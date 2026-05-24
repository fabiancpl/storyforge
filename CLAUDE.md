# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at http://localhost:3000 (sets NODE_OPTIONS for WSL2 IPv4)
npm run build    # Production build (run to verify no TS/compile errors)
npm run start    # Start production server
npm run lint     # Run ESLint
npx prisma migrate dev --name <description>   # Create migration file + apply to local DB
npx prisma generate                           # Regenerate Prisma client (also run automatically by migrate dev)
```

## Tech Stack

**Storyforge** is a Next.js 16 App Router app where users read LLM-generated stories one chapter per day (max 5 chapters), with mandatory feedback between chapters.

- **Next.js 16** (App Router, server components by default)
- **React 19**
- **Tailwind CSS v4** (PostCSS plugin, `@theme` directive, no `tailwind.config.ts`)
- **shadcn/ui v4** (`base-nova` style, components in `src/components/ui/`)
- **TypeScript** throughout — no `any` types
- **Auth.js v5** (`next-auth@beta`)
- **Prisma v7** + **PostgreSQL** (Supabase)
- **Server Actions** for all data mutations
- **Anthropic SDK** (`@anthropic-ai/sdk`) — Claude streaming for chapter generation

## Routing & Page Pattern

```
/                              Landing page — "Try for free" CTA + Google sign-in
/(app)/layout.tsx              Auth guard — server component, calls auth() + redirect('/')
/dashboard                     Active story card, onboarding for new users, recent completed
/(story)/layout.tsx            Header-only layout — AppLayout for auth users, minimal header + sign-in for guests
/story/new                     2-step wizard: genre selection → keyword selection (min 3 of 10); open to guests
/story/[storyId]               Story overview with chapter list and per-chapter ratings
/story/[storyId]/chapter/[num] Chapter reader + feedback form (guests see sign-in panel instead)
/library                       All stories grouped by Active / Completed / Abandoned
/settings                      User profile (name) and WhatsApp notification number
/api/auth/migrate              GET — migrates guest story to authenticated user after sign-in
/legal/[doc]                   Static legal documents rendered from Markdown — supports `privacy-policy` and `terms-of-service`
```

Story routes live under `/(story)/` (not `/(app)/`) so they are accessible without auth. Access control is enforced per-page: `[storyId]` pages require either a valid session or a matching `guest_story_token` cookie; unauthenticated requests with neither redirect to `/`.

### Page pattern

Pages are **server wrappers** that fetch data and pass it to **client components** for interactivity:
- `src/app/(story)/story/new/page.tsx` → `<NewStoryWizard>` (client)
- `src/app/(story)/story/[storyId]/page.tsx` → `<ChapterList>` + `<AbandonStoryButton>` (both client)
- `src/app/(story)/story/[storyId]/chapter/[num]/page.tsx` → `<ChapterPageClient>` (client)

`<ChapterList>` must be a client component because it runs a live countdown (`useCountdown`) for the cooldown state. It derives chapter states from the `story` prop — no extra fetch needed.

### Legal pages (`/legal/[doc]`)

- Source files: `legal/privacy_policy.md` and `legal/terms_of_service.md` (project root)
- Rendered server-side on every request using `marked` (npm package) — changes to `.md` files take effect on the next deploy
- URL slug → filename mapping is hardcoded in `src/app/legal/[doc]/page.tsx`; unknown slugs return 404
- Dynamic (not statically pre-rendered) because `auth()` is called to determine the header logo destination

### Header logo navigation

The logo links to different destinations depending on auth state:
- **Authenticated** (`Header.tsx`): links to `/dashboard`
- **Unauthenticated** (`(story)/layout.tsx` guest header, `legal/[doc]` page): links to `/`

This is safe for the guest migration flow — navigating to `/` does not clear the `guest_story_token` cookie, so the migration route still claims the guest story when the user signs in from the landing page.

## Data Model (`src/lib/types.ts`)

- `Story.userId` is `string | null` — null for guest stories (no account)
- `Story.guestToken` is an optional UUID stored as an httpOnly cookie (`guest_story_token`, 7-day maxAge); used to validate guest ownership before authentication
- `Story` contains an embedded `keywords: Keyword[]` array (snapshot at creation time)
- `Chapter.number` is 1–5
- `Feedback.toneHint` is optional; injected into next chapter generation prompt
- `Story.nextChapterAvailableAt` is `null` until feedback submitted; then `now + 24h`; reset to `null` again after the next chapter is unlocked
- `Story.nextChapterNotifiedAt` tracks whether a WhatsApp notification has been sent for the current pending event (chapter cooldown or post-story cooldown). Reset to `null` on every feedback submission and on abandon, so the cron always has a clean slate for the new cooldown period
- `User.phone` — optional E.164 WhatsApp number (e.g. `+15551234567`), set via opt-in modal or `/settings`
- Genre stored as `sci_fi` enum in DB (hyphens not allowed in Postgres enums) — mapped at app boundary via `src/lib/db-helpers.ts`

## Data Layer

### Prisma client

- **Prisma v7**: connection config lives in `prisma.config.ts`, not `schema.prisma`
- Runtime client in `src/lib/prisma.ts` — singleton pattern using `globalThis`, uses `@prisma/adapter-pg`
- `DATABASE_URL` = database URL used by the app at runtime
- `DATABASE_URL_DIRECT` = database URL used by Prisma CLI (`prisma db push`, `prisma generate`)

### Schema migrations workflow

Migration files live in `prisma/migrations/` and are committed alongside code. **Never use `prisma db push` for schema changes** — it bypasses migration tracking.

**In a feature branch (schema change):**
1. Edit `schema.prisma`
2. `npx prisma migrate dev --name describe_the_change` — creates `prisma/migrations/TIMESTAMP_name/migration.sql` and applies it to the local DB
3. Commit the migration file together with the code that uses it

**On deploy (Vercel → main):** `migrate deploy` in the build command applies any unapplied migrations automatically. It is a no-op if nothing is pending — safe on every deploy.

**Baseline migration:** `prisma/migrations/20260504175552_init/` was generated with `prisma migrate diff --from-empty --to-schema` and marked as applied on both local and production DBs via `prisma migrate resolve --applied`. It represents the full schema at the point migrations were introduced.

### State / data flow

- No client-side global store — Server Components read directly via query functions in `src/lib/queries/stories.ts`
- All mutations go through Server Actions in `src/lib/actions/story.ts`
- Business rules enforced server-side:
  - Only 1 active story per user at a time
  - 24-hour cooldown after completing **or** abandoning a story before a new one can be started
  - Feedback (1–5 stars + text) required before unlocking next chapter
  - 24-hour cooldown between feedback submission and next chapter unlock
  - Story auto-completes after Chapter 5 feedback is submitted

## Auth (`src/auth.ts`)

Auth.js v5 with Google provider and database sessions via `@auth/prisma-adapter`. Exports `{ handlers, auth, signIn, signOut }`. Use `auth()` in server components/actions for the session. `session.user.id` is available via the augmented type in `src/types/next-auth.d.ts`.

## Story Generation

- **API route**: `POST /api/generate` — auth-checked, streams raw text via `text/plain`
- **Request body**: `{ type: 'first', genre, keywords }` for Chapter 1; `{ type: 'next', storyId }` for Chapters 2–5
- **Server module**: `src/lib/claude.ts` — server-only, imports Anthropic SDK + `fs`; builds prompts, returns `messages.stream()`
- **Client helper**: `src/lib/generate-client.ts` — browser-only fetch + stream reader + XML tag parser
- **LLM output format**: `<story-title>…</story-title><chapter-title>…</chapter-title>` then prose content. First chapter includes story title; subsequent chapters omit it.
- **System prompt**: `prompts/story.md` (project root) — loaded at runtime with `fs.readFileSync`. Override with `STORY_PROMPT_FILE` env var (absolute path) to swap prompts per environment without a code deploy. Do NOT put long system prompts in `.env` — use `.md` files.
- **Model params**: all three are env-configurable — `STORY_MODEL` (default: `claude-sonnet-4-6`), `STORY_MAX_TOKENS` (default: `4096`), `STORY_TEMPERATURE` (default: `1.0`)
- **Genre label in prompts**: the localized label from `t.genres` (e.g. `"Terror"`) is used, not the raw genre ID (e.g. `"horror"`)
- **Prompt debugging**: set `DEBUG_PROMPTS=1` in `.env.local` to write full prompt payloads to `debug/prompts/*.json` before each generation call. Files follow the Claude API request format: `timestamp`, `user` (user ID), `model`, `max_tokens`, `temperature`, `system` (system prompt), and `messages` (array of `{role, content}` turns). After generation completes, the assistant response is appended as a final `{role:'assistant'}` message, giving a complete conversation log. The `debug/` directory is gitignored. Local-only — see [Local Development](#local-development) for why it can't run on Vercel.
- **Multi-turn generation**: chapter generation uses the Claude API's multi-turn message format. Chapter 1 uses a single user message. Chapters 2–5 reconstruct the full conversation history — alternating user requests and assistant chapter responses, with reader feedback woven into each user turn — so the model has full context when writing subsequent chapters.

## WhatsApp Notifications

- **Provider abstraction**: `src/lib/whatsapp.ts` — thin router; delegates to the active provider based on `WHATSAPP_PROVIDER` env var (`twilio` | `green-api`, default: `twilio`)
- **Provider implementations**: `src/lib/whatsapp-providers/twilio.ts` and `src/lib/whatsapp-providers/green-api.ts`
- **Public API**: `sendNextChapterReady(phone, title, num, url)` and `sendNewStoryReady(phone, appUrl)` — identical signatures regardless of provider. Message text comes from `t.whatsapp` locale strings
- **Cron endpoint**: `GET /api/cron/notify` — protected by `Authorization: Bearer <CRON_SECRET>` header. Runs two passes:
  1. Active stories where `nextChapterAvailableAt <= now` and `nextChapterNotifiedAt IS NULL` → chapter notification
  2. Most recent completed/abandoned story per user where cooldown has expired and `nextChapterNotifiedAt IS NULL` and user has no active story → new story notification
- **Vercel schedule**: `vercel.json` runs the cron every 10 minutes
- **Opt-in modal**: `src/components/settings/PhoneOptInModal.tsx` — shown once per browser session (via `sessionStorage`) when user has no phone set. Rendered in `AppLayout`, which receives `hasPhone` from the server layout
- **Settings page**: `src/app/(app)/settings/page.tsx` → `<SettingsClient>` — lets users update display name and WhatsApp number
- **Server action**: `src/lib/actions/user.ts` — `updateUserProfile({ name?, phone? })`, normalises phone to E.164
- **Env vars**:
  - `WHATSAPP_PROVIDER` — `twilio` (default) or `green-api`
  - Twilio: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM`
  - Green API: `GREEN_API_INSTANCE_ID`, `GREEN_API_TOKEN` (get credentials at app.green-api.com — scan QR to link your WhatsApp number; chatId format: `{digits}@c.us`)
  - Shared: `NEXT_PUBLIC_APP_URL`, `CRON_SECRET`
- **Local testing**: trigger manually with `curl -H "Authorization: Bearer <CRON_SECRET>" http://localhost:3000/api/cron/notify`

## Internationalization

Language is controlled by the `NEXT_PUBLIC_APP_LOCALE` env var (`en` or `es`). Rebuild required after changing.

### Translation files & module

- **Translation files**: `src/lib/i18n/locales/en.ts` and `src/lib/i18n/locales/es.ts`
- **i18n module**: `src/lib/i18n/index.ts` — exports `t` (typed translations) and `locale`
- **Usage**: `import { t } from '@/lib/i18n'` in any server or client component

### Static content (genres / keywords)

- 3 genres and 10 keywords per genre live in `src/lib/i18n/locales/en.ts` and `es.ts` — not in a separate data file
- `t.genres` is a `GenreInfo[]` array (id, label, description, emoji, color) — iterate directly, look up with `.find()`
- `t.keywords` is a `Record<string, string>` (id → label) — keyword IDs follow the pattern `{genre}-{1..10}` (e.g. `horror-1`, `sci-fi-3`)
- `GenreInfo` interface is defined in `src/lib/types.ts`
- **Keyword labels**: new keywords stored with their translated label at story creation time

### Locale-specific story prompts

- `prompts/story.en.md` and `prompts/story.es.md` — selected at runtime in `src/lib/claude.ts` based on locale
- **Override**: `STORY_PROMPT_FILE` env var takes precedence over locale-based selection (add new locales by creating `prompts/story.{locale}.md`)

### `NEXT_PUBLIC_APP_LOCALE` on Vercel
`NEXT_PUBLIC_*` vars are inlined at **build time** by Next.js — changing them in the Vercel dashboard requires a **redeploy** to take effect (not just a restart).

## Design System

### Conventions

- Dark theme only (no toggle) — `<html class="dark">` set at root
- Color tokens (genre / story-status / chapter-state palettes) live in component sources and `src/lib/i18n/locales/*.ts` (`GenreInfo.color`)
- `next-ready` chapter state requires `story.nextChapterAvailableAt != null` — must match the chapter page's generation condition exactly
- Card pattern: `bg-zinc-900/60 border border-white/10 rounded-xl`
- shadcn/ui v4 uses base-ui primitives — no `asChild` prop on `DropdownMenuTrigger`; `Select` `onValueChange` accepts `string | null`

### Static profile images (`public/brand/`)

Generated by `node scripts/generate-brand-assets.js`. Produces `.svg`, `.png`, and `.jpg` for each variant defined in the `VARIANTS` array at the top of the script. To add a new locale, add an entry there and re-run.

| File | Purpose |
|---|---|
| `tramia-profile.*` | Spanish profile photo (TramIA) |
| `storyforge-profile.*` | English profile photo (Storyforge) |

**Font in brand assets**: the script base64-encodes `public/fonts/nunito-sans-latin-400.ttf` and `nunito-sans-latin-800.ttf` and injects them as `@font-face` data URIs into each SVG before passing it to sharp. This is required because librsvg (sharp's SVG renderer) resolves fonts via Fontconfig — Nunito Sans is not a system font on this host, so without embedding it would fall back to Noto Sans. Both weights are needed: 800 for the app name, 400 for the tagline.

### og:image (`src/app/opengraph-image.tsx`)

- **Size**: 1200×630 (`next/og` `ImageResponse`, statically pre-rendered at build time)
- **Font**: Nunito Sans ExtraBold (weight 800) loaded from `public/fonts/nunito-sans-latin-800.ttf` — a static TTF instance extracted from the variable-font woff2 that `next/font/google` downloads. Satori does not support variable fonts or woff2, so the TTF must be a static instance.
- **Icon ratio**: BookOpen icon is 62.6% of the container width (163px in a 260px container) — same ratio as the brand asset SVGs (288px in a 460px container), matching the visual proportions across all outputs.
- **Regenerating the font files**: if the Nunito Sans version changes (i.e. `next/font/google` downloads a new woff2), regenerate the TTFs with:
  ```bash
  python3 -c "
  from fontTools.ttLib import TTFont
  from fontTools.varLib.instancer import instantiateVariableFont
  src = '.next/static/media/<hash>-s.p.<hash>.woff2'   # the .p. file = primary Latin subset
  for w in [400, 800]:
    f = TTFont(src)
    instantiateVariableFont(f, {'wght': w}, inplace=True)
    f.flavor = None
    f.save(f'public/fonts/nunito-sans-latin-{w}.ttf')
  "
  ```
  The `.p.` segment in the woff2 filename marks the primary (basic Latin, U+0000–00FF) subset — the only one needed for the og:image.
- **Design**: Midnight Galaxy background (identical layers to the landing page) + `BookOpen` icon in a `rounded-2xl` container + app name (`t.app.name`) in white.

## Local Development

### Local Postgres (PostgreSQL 16 in WSL2)

- PostgreSQL 16 runs on `127.0.0.1:5432`, username `postgres`, password `postgres`, database `storyforge_dev`
- Uses TCP (`127.0.0.1`) with `scram-sha-256` auth — peer auth only works via Unix socket as the system user
- Both `DATABASE_URL` and `DATABASE_URL_DIRECT` point to the same local URL (no pgbouncer)
- `.env.local` connection strings (currently active):
  ```
  DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/storyforge_dev"
  DATABASE_URL_DIRECT="postgresql://postgres:postgres@127.0.0.1:5432/storyforge_dev"
  ```
- To switch back to Supabase for local testing, swap in the commented-out Supabase lines in `.env.local`

### Supabase via WSL2 (kept for reference)

- `DATABASE_URL` = Supabase transaction pooler (port 6543) — used by the app at runtime
- `DATABASE_URL_DIRECT` = Supabase direct connection (port 5432) — used by Prisma CLI only
- **WSL2 note**: the direct Supabase hostname (`db.[ref].supabase.co`) is IPv6-only; always use the pooler URL (`aws-0-[region].pooler.supabase.com:6543`) for `DATABASE_URL` locally
- Pooler URL requires `?pgbouncer=true` and username format `postgres.[project-ref]`
- Special chars in passwords must be URL-encoded in connection strings (`&`→`%26`, `$`→`%24`, `!`→`%21`)
- **Schema changes via Supabase on WSL2**: `npx prisma db push` hangs indefinitely because Prisma's schema engine (Rust-based) cannot complete authentication through the pgbouncer pooler, even though the Node.js `pg` client connects fine. Workaround: apply DDL directly via the `pg` client, then run `npx prisma generate`:
  ```js
  // Run once to apply the migration
  node -e "
  require('dotenv').config({path:'.env.local'});
  const pg = require('pg');
  const client = new pg.Client({connectionString: process.env.DATABASE_URL});
  client.connect()
    .then(() => client.query('ALTER TABLE ... '))
    .then(r => console.log(r.command))
    .finally(() => client.end());
  "
  // Then regenerate the Prisma client
  node -e "require('dotenv').config({path:'.env.local'}); require('child_process').execSync('npx prisma generate', {env:{...process.env, DATABASE_URL_DIRECT: process.env.DATABASE_URL}, stdio:'inherit'});"
  ```

### Local-only env knobs

- `CHAPTER_COOLDOWN_MS=120000` in `.env.local` shrinks the 24-hour chapter cooldown to 120s for testing. Omit in production.
- `DEBUG_PROMPTS=1` in `.env.local` writes prompt payloads to `debug/prompts/*.json` (see [Story Generation](#story-generation) for the file format). Local-only because it writes to `process.cwd()/debug/`, which is read-only on Vercel.

## Deployment (Vercel)

### Environment files

- `.env` — production values, **gitignored**, used as source of truth for Vercel env vars
- `.env.local` — local dev overrides (e.g. `CHAPTER_COOLDOWN_MS=120000`, `DEBUG_PROMPTS=1`), also gitignored
- Vercel never reads these files — vars must be set in the Vercel dashboard or via CLI

### Setting env vars via CLI

```bash
# Remove a var
vercel env rm VAR_NAME production --yes

# Add a var
echo "value" | vercel env add VAR_NAME production

# Bulk-add all non-empty vars from .env
while IFS= read -r line; do
  [[ "$line" =~ ^#.*$ || -z "$line" ]] && continue
  key="${line%%=*}"; value="${line#*=}"
  value="${value%\"}"; value="${value#\"}"
  [ -z "$value" ] && continue
  printf '%s' "$value" | vercel env add "$key" production
done < .env
```

### Build command

Override the default in Vercel → Settings → General → Build Command:
```
npx prisma migrate deploy && npx prisma generate && npm run build
```
- `migrate deploy` applies any pending migrations to the production DB (requires `DATABASE_URL_DIRECT` to be set in Vercel env vars). No-op when schema is already in sync.
- `prisma generate` regenerates the Prisma client — must run before `next build`.

### Google OAuth

Add the Vercel deployment URL to the OAuth client in Google Cloud Console:
- Authorized JavaScript origins: `https://your-app.vercel.app`
- Authorized redirect URIs: `https://your-app.vercel.app/api/auth/callback/google`

## Known Issues / Technical Debt

1. No preview/staging DB. Currently there is a single Supabase branch (default). Despite there is a local PostgreSQL instance for development purposes, there is no preview/staging DB. Proper multi-environment support (separate Supabase branches per Vercel environment, preview deployments with isolated DBs) has not been set up.

2. Concurrent chapter generation from multiple devices. Two devices can simultaneously pass the pre-flight checks in `POST /api/generate` (both read the same `nextChapterAvailableAt` before either clears it) and both fire a full Claude streaming request. The DB `@@unique([storyId, number])` constraint on `Chapter` plus the `P2002` catch in `unlockNextChapter` prevent a duplicate row, but one LLM generation is wasted entirely. Fix: clear `nextChapterAvailableAt` (or set a `generating` flag) atomically before starting the stream, so the second device's pre-flight check fails immediately rather than at save time.

## Potential improvements

1. Persist streaming server-side, not client-mediated. Today `/api/generate` streams text to the browser, which then calls a Server Action to save. If the user closes the tab mid-stream, the generation is lost — and you've already paid for the tokens. I'd write to the DB as the stream progresses (chunk into a Chapter row with a status: 'generating' | 'complete'), then have the client read from the DB. This also fixes the concurrent-generation race marked as technical debt (set status='generating' atomically as the gate). It removes a class of bugs (lost generations, race conditions, client/server desync)rather than just paying down debt.

2. Genre as TEXT + check constraint, not Postgres enum. The sci-fi ↔ sci_fi mapping in `src/lib/db-helpers.ts` exists purely because enums can't have hyphens. Adding/removing a genre now requires a migration. A text column with a check constraint (or just an app-layer validator) is more flexible at no real cost.

3. Routing middleware for the guest/auth boundary. Per-page cookie+session checks across `/(story)/` are duplicated logic that's easy to drift. Vercel Routing Middleware (or Next middleware) would centralize "valid session OR matching `guest_story_token`" once.

4. Runtime locale, not build-time. `NEXT_PUBLIC_APP_LOCALE` is inlined at build, so EN/ES require separate deploys. Reading from a cookie/header with a server-side `t()` factory would let one deploy serve both — and lets users switch.

5. A real test harness for the cooldown/feedback rules. The 24h cooldowns, "1 active story", and auto-complete-on-ch5 logic are pure server-side state machines — exactly what's worth a Vitest suite hitting `actions/story.ts` against a throwaway Postgres. Right now the only safety net is `npm run build`. See [TESTS-PLAN.md](./TESTS-PLAN.md) for the proposed suite.
