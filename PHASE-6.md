# Phase 6 — Guest Flow: Implementation Plan

Guest users can create a story and read Chapter 1 without an account. Chapter 2 requires sign-in. After sign-in, the guest story is migrated to their account.

---

## Database — `prisma/schema.prisma`

Two field changes on `Story`:

- `userId String` → `userId String?` (nullable — guest stories have no user)
- Add `guestToken String? @unique` — a UUID set on guest stories, stored in a cookie, used for ownership validation before authentication

The existing `@@index([userId, status])` still works with nullable values in Postgres.

---

## TypeScript Types — `src/lib/types.ts`

- `Story.userId: string | null`
- Add `Story.guestToken?: string`

---

## Routing Restructure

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

`/(story)/layout.tsx` logic:
- Session exists → proceed normally (render AppLayout header)
- No session but `guest_story_token` cookie exists → allow (render minimal header with Sign In link)
- Neither → only block for `[storyId]` routes; `/story/new` is always open

---

## Generate API — `src/app/api/generate/route.ts`

- `type: 'first'` — **remove auth requirement**. This endpoint only streams LLM text; no DB write happens here.
- `type: 'next'` — **keep auth requirement**. Guests cannot generate Chapter 2+.

---

## Server Actions — `src/lib/actions/story.ts`

**`startStory()`** — major change:
- Read session; `userId = session?.user?.id ?? null`
- For authenticated users: run existing active-story and cooldown checks
- For guests: skip those checks (no prior stories)
- Generate `guestToken = crypto.randomUUID()` when `userId` is null
- Create story with nullable `userId` and `guestToken`
- After creation, set `guest_story_token` cookie (httpOnly, `sameSite: 'lax'`, 7-day maxAge) via `cookies().set()`

**`submitFeedback()`, `unlockNextChapter()`, `abandonStory()`** — no guest support needed. The sign-in prompt replaces the feedback form for guests, so they never reach these actions without an account.

---

## Queries — `src/lib/queries/stories.ts`

**`getStoryById(storyId, userId, guestToken?)`**:
- If `userId`: `where: { id: storyId, userId }`
- If `guestToken` (and no userId): `where: { id: storyId, guestToken }`

**`getChapterWithStory(storyId, chapterNum, userId, guestToken?)`**: same pattern.

Calling page components pass the `guestToken` from the cookie when the session has no user.

---

## Guest Story Migration — new `src/app/api/auth/migrate/route.ts`

A `GET` route handler (needs to set/delete cookies and redirect — cannot be a server component):

```
GET /api/auth/migrate
```

1. Validate session (must be authenticated; redirect to `/` if not)
2. Read `guest_story_token` cookie
3. If found: find story by `guestToken` where `userId IS NULL`; update `userId = session.user.id`, clear `guestToken`
4. Delete the cookie from the response
5. Redirect: to `/story/[id]` if migration happened, to `/dashboard` otherwise

This handler is used as the `callbackUrl` whenever a guest initiates sign-in.

---

## Chapter Page — `/(story)/story/[storyId]/chapter/[num]/page.tsx`

In `ChapterPageClient`, when the story's `userId` is null (guest story):
- Hide the feedback form
- Show a "Sign in to continue your story" panel with a Google sign-in button
- The sign-in button targets `/api/auth/signin/google?callbackUrl=/api/auth/migrate`

---

## Landing Page — `src/app/page.tsx`

Add a secondary CTA alongside the Google sign-in button:
- "Start a story — no account needed" → links to `/story/new`

---

## `NewStoryWizard` — `src/components/story/NewStoryWizard.tsx`

Minor changes:
- The server page wrapper (`/(story)/story/new/page.tsx`) skips the `getActiveStory` check when no session is present
- The wizard itself changes little — it already calls `generateFirstChapter()` + `startStory()`; both will work without auth after the above changes

---

## Key Invariants to Preserve

| Constraint | How it's maintained |
|---|---|
| One active story per user | `startStory()` cooldown/active check only runs when `userId` is not null |
| Chapter 2+ requires auth | `type: 'next'` in generate API still requires session |
| Story ownership | `getStoryById` validates `userId OR guestToken` (never both null) |
| Migration is idempotent | Route handler checks `userId IS NULL` before migrating |
| Guest token security | Token is httpOnly cookie + DB-unique; never exposed in URLs |

---

## Files Changed

| File | Change type |
|---|---|
| `prisma/schema.prisma` | Schema: nullable userId, add guestToken |
| `src/lib/types.ts` | Type: nullable userId, add guestToken |
| `src/app/(app)/layout.tsx` | Remove story/* routes (they move out) |
| `src/app/(story)/layout.tsx` | **New** — guest-aware layout |
| `src/app/(story)/story/new/page.tsx` | Moved + remove auth guard logic |
| `src/app/(story)/story/[storyId]/page.tsx` | Moved + accept guestToken |
| `src/app/(story)/story/[storyId]/chapter/[num]/page.tsx` | Moved + accept guestToken |
| `src/app/api/generate/route.ts` | Allow unauthenticated for `type='first'` |
| `src/app/api/auth/migrate/route.ts` | **New** — migration handler |
| `src/lib/actions/story.ts` | `startStory()` guest support + cookie |
| `src/lib/queries/stories.ts` | Accept optional guestToken |
| `src/components/story/NewStoryWizard.tsx` | Minor: no auth assumption |
| `src/app/page.tsx` | Add "no account needed" CTA |
| Chapter client component | Add sign-in-to-continue panel for guests |

---

## Risk Notes

- **Nullable userId is the highest-risk change** — every existing query filtering by `userId` must be audited so no guest story is accidentally returned in authenticated contexts (e.g. library, dashboard).
- The `@@index([userId, status])` partial index: confirm Postgres handles nullable values correctly (it does — NULLs are simply not matched by equality).
- Guest stories with no userId should never appear in `/dashboard`, `/library`, or any authenticated list query.
