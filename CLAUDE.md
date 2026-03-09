# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at http://localhost:3000
npm run build    # Production build (run to verify no TS/compile errors)
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Architecture

**Storyforge** is a Next.js 16 App Router app where users read LLM-generated stories one chapter per day (max 5 chapters), with mandatory feedback between chapters.

### Tech Stack
- **Next.js 16** (App Router, all pages are `'use client'`)
- **React 19** with Context + `useReducer` for state
- **Tailwind CSS v4** (PostCSS plugin, `@theme` directive, no `tailwind.config.ts`)
- **shadcn/ui v4** (`base-nova` style, components in `src/components/ui/`)
- **TypeScript** throughout — no `any` types
- **No backend yet** — all state is client-side with `localStorage` persistence

### State Management (`src/lib/mock-store.tsx`)
Single `AppStoreProvider` wraps the entire app. State shape:
```
{ currentUser: User | null, stories: Story[], _hydrated: boolean }
```
Actions: `LOGIN | LOGOUT | HYDRATE | START_STORY | UNLOCK_CHAPTER | SUBMIT_FEEDBACK | ABANDON_STORY`

Key business rules enforced in the store:
- Only 1 active story allowed per user at a time
- Feedback (1–5 stars + text) is required before unlocking the next chapter
- 20-hour cooldown between feedback submission and next chapter unlock
- Story auto-completes after Chapter 5 feedback is submitted
- A new story can only be started the day after completing/abandoning the current one

Access via `useAppStore()` hook (throws if used outside provider).

### Routing
```
/                          Login landing (redirects to /dashboard if logged in)
/(app)/layout.tsx          Auth guard — redirects to / if logged out
/dashboard                 Active story card, onboarding for new users, recent completed
/story/new                 2-step wizard: genre selection → keyword selection (min 3 of 10)
/story/[storyId]           Story overview with chapter list and per-chapter ratings
/story/[storyId]/chapter/[num]   Chapter reader + inline feedback form
/library                   All stories grouped by Active / Completed / Abandoned
```

### Data Model (`src/lib/types.ts`)
- `Story` contains an embedded `keywords: Keyword[]` array (snapshot stored at creation, not a foreign key reference — keywords can change over time)
- `Chapter.number` is 1–5
- `Feedback.toneHint` is optional; when present it should be injected into the next chapter generation prompt
- `Story.nextChapterAvailableAt` is `undefined` until feedback is submitted; then set to `now + 20h`

### Static Content (`src/lib/mock-data.ts`)
- 3 genres: Horror (red), Fantasy (purple), Sci-Fi (cyan)
- 10 keywords per genre (stored here; copy stored on Story at creation)
- `MOCK_USER` and `MOCK_STORIES` for UI development (3 stories covering all states)

### Design Conventions
- Dark theme only (no toggle) — `<html class="dark">` set at root
- Genre color palette: `red-*` Horror, `purple-*` Fantasy, `cyan-*` Sci-Fi
- Status colors: green=active, blue=completed, yellow=feedback pending, orange=cooldown
- Card pattern: `bg-zinc-900/60 border border-white/10 rounded-xl`
- shadcn/ui v4 uses base-ui primitives — no `asChild` prop on `DropdownMenuTrigger`; `Select` `onValueChange` accepts `string | null`

## Planned Next Steps
1. Real auth — Auth.js v5 with Google provider
2. Database — Prisma + PostgreSQL (Supabase)
3. LLM integration — Anthropic Claude API with streaming for chapter generation
4. Bilingual support — English and Spanish
