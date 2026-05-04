# Phase 6 — Guest Flow: Implementation Plan

Guest users can create a story and read Chapter 1 without an account. Chapter 2 requires sign-in. After sign-in, the guest story is migrated to their account.

---

## ✅ Database — `prisma/schema.prisma`

Two field changes on `Story`:

- `userId String` → `userId String?` (nullable — guest stories have no user)
- Add `guestToken String? @unique` — a UUID set on guest stories, stored in a cookie, used for ownership validation before authentication

The existing `@@index([userId, status])` still works with nullable values in Postgres.

---

## ✅ TypeScript Types — `src/lib/types.ts`

- `Story.userId: string | null`
- Add `Story.guestToken?: string`

---

## ✅ Routing Restructure

Currently all story routes live under `/(app)/`, which has a hard auth redirect in its layout. `/story/new` must move outside the auth guard — but Chapter 1 reading also needs to work without auth, so the entire story route subtree moves.

**New structure:**

```
src/app/
  /(app)/                                         ← auth-only routes (unchanged guard)
    dashboard/
    library/
    settings/
  /(story)/                                       ← new group: auth or guest token
    layout.tsx                                    ← new: allows both
    story/
      new/page.tsx                                ← moved from (app)
      [storyId]/page.tsx                          ← moved from (app)
      [storyId]/chapter/[num]/page.tsx            ← moved from (app)
```

`/(story)/layout.tsx` is an `async` server component that only manages the header — access control lives in the individual page components, not here (layouts in Next.js App Router have no access to URL params or pathname).

Header logic:
- Session exists → query `prisma.user.findUnique` for `hasPhone` (same as `(app)/layout.tsx`) and render `AppLayout` — already importable from `src/components/layout/AppLayout`
- No session → render a minimal header with a `GoogleSignInButton` in the top-right corner, `callbackUrl='/api/auth/migrate'`

Access control for `/story/new`: always open — the page renders regardless of cookie presence.
Access control for `[storyId]` routes: enforced in the page component (see Page Components Pattern).

---

## ✅ Generate API — `src/app/api/generate/route.ts`

- `type: 'first'` — **remove auth requirement**. This endpoint only streams LLM text; no DB write happens here. The call to `createFirstChapterStream(genre, keywords, session.user.id)` must change to `createFirstChapterStream(genre, keywords, session?.user?.id ?? null)` — userId is only used for debug logging and accepts null. The `createFirstChapterStream` signature in `src/lib/claude.ts` must also be updated to accept `string | null`.
- `type: 'next'` — **keep auth requirement**. Guests cannot generate Chapter 2+.

---

## ✅ Server Actions — `src/lib/actions/story.ts`

**`startStory()`** — major change:
- Read session; `userId = session?.user?.id ?? null`
- For authenticated users: run existing active-story and cooldown checks
- For guests: skip those checks (no prior stories)
- Generate `guestToken = crypto.randomUUID()` when `userId` is null
- Create story with nullable `userId` and `guestToken`
- After creation, set `guest_story_token` cookie (httpOnly, `sameSite: 'lax'`, 7-day maxAge) via `(await cookies()).set()` — `cookies()` is async in Next.js 15

**`submitFeedback()`, `unlockNextChapter()`, `abandonStory()`** — no guest support needed. The sign-in prompt replaces the feedback form for guests, so they never reach these actions without an account.

---

## ✅ Queries — `src/lib/queries/stories.ts`

**`getStoryById(storyId, userId, guestToken?)`**:
- If `userId`: `where: { id: storyId, userId }`
- If `guestToken` (and no userId): `where: { id: storyId, guestToken }`
- If neither: return `null` immediately — never issue an unguarded query

**`getChapterWithStory(storyId, chapterNum, userId, guestToken?)`**: same pattern, same neither-null guard.

**`getStoryByGuestToken(guestToken: string)`**: `prisma.story.findUnique({ where: { guestToken } })` — used only by the `/story/new` page wrapper to redirect returning guests. Does not require a `storyId`.

Calling page components pass the `guestToken` from the cookie when the session has no user.

---

## ✅ Guest Story Migration — new `src/app/api/auth/migrate/route.ts`

A `GET` route handler (needs to set/delete cookies and redirect — cannot be a server component):

```
GET /api/auth/migrate
```

1. Validate session (must be authenticated; redirect to `/` if not)
2. Read `guest_story_token` cookie
3. If found:
   - Check whether the user has **any** story in the DB (`findFirst({ where: { userId } })`, regardless of status)
   - If the user has at least one story → **skip migration**: delete the cookie, leave the guest story untouched in DB (it will be cleaned up by the orphan cron), redirect to `/dashboard`
   - If the user has no stories → **migrate**: find the story by `guestToken` where `userId IS NULL`; update `userId = session.user.id`, clear `guestToken`; delete the cookie; redirect to `/dashboard`
4. If no cookie found → redirect to `/dashboard`

This handler is used as the `callbackUrl` whenever a guest initiates sign-in.

**Implementation notes (deviations from original plan):**
- Cookie is read from `request.cookies` (the `NextRequest` param), not from `cookies()` in `next/headers` — the latter does not reliably attach mutations to a concurrent `NextResponse.redirect()`.
- Cookie deletion uses `response.cookies.delete()` on the `NextResponse` object for the same reason.
- Redirect URLs are built from the `Host` request header (with `x-forwarded-proto` for HTTPS), not from `request.url` — the dev server binds to `0.0.0.0` so `request.url` would produce `http://0.0.0.0:3000/…` in the browser.
- Skip-migration case redirects to `/dashboard?notice=story_kept` and renders a self-dismissing toast (`MigrationNotice` client component) so the user understands why their guest story was not imported.

---

## ✅ Page Components Pattern

Both `[storyId]/page.tsx` and `[storyId]/chapter/[num]/page.tsx` are server components that resolve ownership before rendering. The credential resolution block is identical for both:

```ts
const session = await auth();
const userId = session?.user?.id ?? null;
const guestToken = userId ? null : (await cookies()).get('guest_story_token')?.value ?? null;

// No credentials at all — redirect to landing rather than showing a 404
if (!userId && !guestToken) redirect('/');
```

The query call differs per page:
- `[storyId]/page.tsx` → `const story = await getStoryById(storyId, userId, guestToken ?? undefined);`
- `[storyId]/chapter/[num]/page.tsx` → `const chapter = await getChapterWithStory(storyId, chapterNum, userId, guestToken ?? undefined);`

Both follow with `if (!result) notFound();` — covers both "story doesn't exist" and "ownership mismatch".

`guestToken` is only read when there is no session. The pre-query `redirect('/')` handles the no-credential case; `notFound()` handles valid credentials that don't match the requested story.

---

## ✅ Story Overview — `/(story)/story/[storyId]/page.tsx`

In the story overview, when the story's `userId` is null (guest story):
- Hide the `AbandonStoryButton` — `abandonStory()` requires auth and has no guest support

**Additional fix applied:** `AbandonStoryButton` is also gated behind `currentChapterHasFeedback` for authenticated users, matching the chapter page behavior — the button only appears after the current chapter has feedback submitted.

---

## ✅ Chapter Page — `/(story)/story/[storyId]/chapter/[num]/page.tsx`

In `ChapterPageClient`, when the story's `userId` is null (guest story):
- Hide the feedback form and all next-chapter CTAs
- Show a "Sign in to continue your story" panel containing a `GoogleSignInButton`, `callbackUrl='/api/auth/migrate'`
- After sign-in, the user lands on `/dashboard` and can navigate back to Chapter 1 to submit feedback

---

## ✅ Landing Page — `src/app/page.tsx`

Two changes:

1. **"Probar ahora" CTA** — a secondary outline button above "Iniciar sesión con Google" that links to `/story/new`. No account required.

2. **`callbackUrl` change** — the sign-in button uses `callbackUrl='/api/auth/migrate'` instead of `'/dashboard'`. The migrate route is idempotent: it migrates a guest story when a cookie is present, and always redirects to `/dashboard`. This means all sign-in buttons everywhere (landing, chapter page, story header) use the same `callbackUrl` with no conditional logic needed.

---

## ✅ `NewStoryWizard` — `src/components/story/NewStoryWizard.tsx`

The wizard component itself (`NewStoryWizard.tsx`) needs **no changes** — it has no direct auth dependency. It receives `{ hasActiveStory, cooldownUntil }` props from the server page wrapper and calls `generateFirstChapter()` + `startStory()`, both of which work without auth after their respective changes. Guests are always passed `hasActiveStory=false, cooldownUntil=null`.

The server page wrapper (`/(story)/story/new/page.tsx`) handles all detection:
- Session present → run existing `getActiveStory` + cooldown checks; pass `hasActiveStory` and `cooldownUntil` directly to the wizard (the wizard renders the blocked state — no redirect)
- No session but `guest_story_token` cookie present → `getStoryByGuestToken(token)`; if found, redirect to `/story/[storyId]/chapter/1`
- Neither → render the wizard with `hasActiveStory=false, cooldownUntil=null`

**Deviation from original plan:** the plan said "redirect to `/dashboard` if blocked" for authenticated users. This was not implemented — the wizard already handles the blocked state with an inline message, and redirecting would silently drop the user with no explanation.

---

## Key Invariants to Preserve

| Constraint | How it's maintained |
|---|---|
| One active story per user | `startStory()` cooldown/active check only runs when `userId` is not null |
| Chapter 2+ requires auth | `type: 'next'` in generate API still requires session |
| Story ownership | `getStoryById` validates `userId OR guestToken` (never both null); mismatched access returns null → 404 |
| Guest cannot access others' stories | Guest with a `guestToken` cookie visiting a different `storyId` gets null from the query → 404 |
| Guest cannot access Chapter 2+ | Chapter 2 is never written to DB for guests; query returns null → 404 |
| Migration is idempotent | Route handler checks `userId IS NULL` before migrating; skipped entirely if user already has any story |
| Guest token security | Token is httpOnly cookie + DB-unique; never exposed in URLs |

---

## Files Changed

| File | Change type |
|---|---|
| `prisma/schema.prisma` | Schema: nullable userId, add guestToken |
| `src/lib/types.ts` | Type: nullable userId, add guestToken |
| `src/app/(app)/story/` | Delete directory — pages move to `/(story)/story/` |
| `src/app/(story)/layout.tsx` | **New** — header-only layout; queries `hasPhone` for authenticated sessions, renders minimal header for guests |
| `src/app/(story)/story/new/page.tsx` | Moved + remove auth guard logic |
| `src/app/(story)/story/[storyId]/page.tsx` | Moved + accept guestToken |
| `src/app/(story)/story/[storyId]/chapter/[num]/page.tsx` | Moved + accept guestToken |
| `src/app/api/generate/route.ts` | Allow unauthenticated for `type='first'` |
| `src/lib/claude.ts` | `createFirstChapterStream` userId param: `string` → `string | null` |
| `src/app/api/auth/migrate/route.ts` | **New** — migration handler |
| `src/lib/actions/story.ts` | `startStory()` guest support + cookie |
| `src/lib/queries/stories.ts` | Accept optional guestToken |
| `src/app/page.tsx` | Add "Probar ahora" CTA; change sign-in `callbackUrl` to `/api/auth/migrate` |
| `src/components/auth/GoogleSignInButton.tsx` | **New** — `interface Props { callbackUrl: string; className?: string }` — shared sign-in button used in landing (full-width), chapter page (centered panel), and story layout header (compact, top-right) |
| `src/components/story/ChapterPageClient.tsx` | Add sign-in-to-continue panel for guests |

---

## Risk Notes

- **Nullable userId is the highest-risk change** — every existing query filtering by `userId` must be audited so no guest story is accidentally returned in authenticated contexts (e.g. library, dashboard).
- The `@@index([userId, status])` partial index: confirm Postgres handles nullable values correctly (it does — NULLs are simply not matched by equality).
- Guest stories with no userId should never appear in `/dashboard`, `/library`, or any authenticated list query.
- **WhatsApp cron (`/api/cron/notify`) — verified safe**: Pass 1 filters `user: { phone: { not: null } }` which requires a non-null user relation — guest stories (userId=NULL) are excluded automatically. Pass 2 queries `prisma.user.findMany` and joins back to stories via userId — guest stories can never appear. No cron changes needed.

---

## Technical Debt

- **Orphan guest story cleanup** — guest stories with `userId IS NULL` accumulate when: the cookie expires before sign-in, migration is skipped (user already has stories), or a guest starts a new story over an existing one. A cleanup cron (`DELETE FROM stories WHERE user_id IS NULL AND started_at < now() - interval '7 days'`) should be added in a follow-up phase to prevent indefinite DB bloat.
