# Tests Plan

A pragmatic minimum test suite for Storyforge — ~15-20 tests focused on the rules that would actually break the product if wrong.

## Stack

- **Vitest** — matches the existing TS/Next stack
- **Throwaway Postgres** — Docker container in CI, the local PG instance locally
- **Reset between tests** — `TRUNCATE ... CASCADE` rather than recreating the schema (fast enough, keeps tests independent)
- **`beforeEach` over `beforeAll`** — so tests can run in parallel and stay isolated
- **Helper** — `tests/db-setup.ts` to truncate all tables and seed a known user

## Tier 1 — Pure unit tests (fast, no DB)

Catch silly bugs in milliseconds.

1. **`db-helpers.ts` — genre roundtrip.** `sci-fi → sci_fi → sci-fi` for all 3 genres.
2. **`actions/user.ts` — phone normalization to E.164.** Handles spaces, dashes, parens, leading `00`, missing `+`.
3. **`generate-client.ts` — stream tag parser.** Tags split across chunks, missing optional `<story-title>`, malformed input.
4. **`i18n/index.ts` — translation resolution.** `t` resolves correctly for both EN and ES (smoke test, catches typos).

## Tier 2 — Server Action integration tests (real DB, mocked Anthropic)

Mock `claude.ts` to return a canned stream; everything else is real. This is where 80% of the value lives.

5. **`startStory`** — blocks when user has an active story.
6. **`startStory`** — blocks during global 24h cooldown after completion/abandonment.
7. **`startStory`** — succeeds for guest (no `userId`) with cookie token.
8. **`submitFeedback`** — sets `nextChapterAvailableAt = now + 24h`.
9. **`submitFeedback`** — rejects duplicate feedback for the same chapter.
10. **`submitFeedback` on chapter 5** — marks story `completed`, no `nextChapterAvailableAt` set.
11. **`unlockNextChapter`** — rejects when `nextChapterAvailableAt > now`.
12. **`unlockNextChapter`** — clears `nextChapterAvailableAt` after success.
13. **`unlockNextChapter`** — respects `@@unique([storyId, number])`; second concurrent call fails cleanly.
14. **`abandonStory`** — sets `abandonedAt`, starts global cooldown, resets `nextChapterNotifiedAt`.

## Tier 3 — Cross-cutting flows (real DB, end-to-end)

15. **Guest migration.** Create guest story → sign in → `/api/auth/migrate` → story now has `userId`, cookie cleared.
16. **Cron `/api/cron/notify` pass 1.** Picks active stories where cooldown expired AND `nextChapterNotifiedAt IS NULL`; sets `nextChapterNotifiedAt`.
17. **Cron `/api/cron/notify` pass 2.** Picks completed/abandoned stories only when the user has no active story.
18. **Cron auth.** Rejects request without `Bearer <CRON_SECRET>`.

## Out of scope

Skipped on purpose — low ROI relative to the maintenance burden.

- **UI/component tests** for the wizard or chapter reader — the rules are server-side; testing React state churn would mostly retest framework behavior.
- **Anthropic SDK itself** — mock the stream and trust the SDK.
- **Auth.js flows** — well-tested upstream.
- **WhatsApp providers** (Twilio / Green API) — assert that the code calls `sendNextChapterReady` / `sendNewStoryReady` with the right args; don't test the third-party SDKs.
