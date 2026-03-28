# Storyforge — Vision & Scope

## Vision

Storyforge is a web app that delivers personalized, AI-generated fiction one chapter at a time. Instead of binge-reading, users experience stories at a deliberate pace — one chapter per day — making each session feel like a daily ritual. User feedback after every chapter shapes the direction of the story, creating a collaborative loop between the reader and the AI narrator.

## Problem

Long-form AI-generated content is often consumed all at once and feels disposable. There is no sense of anticipation, no investment in the story, and no mechanism for the reader to influence where it goes. Storyforge addresses this by introducing pacing, personalization, and reader agency.

## Target Users

Casual fiction readers who enjoy genre stories (horror, fantasy, sci-fi) and want a low-commitment daily reading habit with a personalized touch.

## Core Concept

1. The user picks a **genre** and **1–3 keywords** that seed the story, or selects "Surprise me" to let the app pick one at random.
2. The app generates a **title** and **Chapter 1**.
3. Each subsequent day, one new chapter is unlocked — up to **5 chapters total**.
4. After reading each chapter, the user must submit **feedback** (1–5 stars + short text) to unlock the next one. They can also leave a **tone hint** (e.g., "more suspense", "faster pace") that influences the next chapter's generation.
5. After the final chapter, the user can start a **new story** the following day.

## Genres & Keywords

Three genres are supported, each with a curated list of 10 keywords. Users select 1–3 to seed their story, or choose "Surprise me" to have one keyword picked randomly (not revealed before generation). Keywords are stored as a snapshot on the story at creation time, so they remain accurate even if the list changes later.

| Genre | Keywords |
|---|---|
| Horror | Haunted house · Ancient curse · Isolation · Possession · Secret society · Forbidden ritual · Supernatural creature · Childhood trauma · Epidemic · Paranoia |
| Fantasy | Dragon · Enchanted forest · Dark prophecy · Lost kingdom · Magic academy · Ancient artifact · Political intrigue · Forbidden love · Shape-shifter · Chosen one |
| Sci-Fi | Space exploration · Artificial intelligence · Time travel · Alien contact · Dystopian government · Genetic engineering · Virtual reality · Post-apocalyptic · Cyberpunk city · Rogue experiment |

## Use Cases

### Authentication
- A user can sign in with their Google account and sign out at any time.
- On first login, the user sees an onboarding screen explaining the daily chapter format before starting their first story.

### Starting a Story
- A user can start a new story by selecting a genre and 1–3 keywords from the curated list, or by choosing "Surprise me" to have one keyword selected randomly.
- The app generates the story title and Chapter 1 immediately.
- A user can only have one active story at a time.
- A new story can only be started the day after completing or abandoning the previous one.

### Reading & Progressing
- A user can read their current chapter at any time.
- The next chapter is unlocked only after: (a) feedback has been submitted on the current chapter, and (b) at least 20 hours have elapsed since the current chapter was first unlocked.
- A story has a maximum of 5 chapters.

### Feedback
- After reading a chapter, the user must submit a rating (1–5 stars) and a short written note (10–500 characters). This is mandatory — it cannot be skipped.
- Optionally, the user can select a tone hint for the next chapter: *Keep it the same · More suspense · Faster pace · More character depth · Darker tone · Lighter tone*.
- Feedback and tone hints are stored and used to influence subsequent chapter generation.

### Finishing or Abandoning
- After submitting feedback on Chapter 5, the story is marked complete.
- A user can abandon their current story after submitting feedback on any chapter. The same cooldown applies — a new story becomes available the next day.
- Abandoned stories remain visible in the library.

### Story Library
- A user can browse all their stories (active, completed, abandoned) at any time.
- Any chapter of any story can be re-read at any time.
- Per-chapter ratings are visible in completed stories.

## Non-Functional Requirements

### Authentication & Security
- Google OAuth via Auth.js. No passwords stored.
- All story and feedback data is scoped to the authenticated user.

### Chapter Pacing
- "Next day" is enforced as a 20-hour minimum cooldown from when the current chapter was first rendered to the user — avoiding strict midnight or timezone dependency.
- Chapter unlock timestamps are enforced server-side.

### Story Generation
- Chapters target approximately 1,100 words (~5 minutes at normal reading speed).
- Generation is on-demand when the user first requests a chapter, using streaming for perceived performance.
- The generation prompt includes: genre, keywords, summaries of all previous chapters, the latest feedback, and the tone hint (if provided).
- A server-side lock prevents duplicate generation for the same chapter.

### Languages
- English and Spanish.

### UI
- Dark-themed, mobile-first, responsive layout.
- Comfortable long-form reading experience: centered content, ~65–75 characters per line.

### Data Storage
- Users, stories, chapters, and feedback are stored in a relational database.
- Keywords are stored as a snapshot on each story at creation time.

## Out of Scope (v1)

- Free-text keyword input (keywords come from the curated list only).
- Multiple simultaneous active stories.
- Social features (sharing, following, comments).
- Audio narration.
- Light mode.
- Genres beyond Horror, Fantasy, and Sci-Fi.

## Roadmap

| Phase | Scope |
|---|---|
| **Phase 1 — UI** | Full front-end with mocked backend. All user flows navigable. ✅ |
| **Phase 2 — Auth & DB** | Google OAuth (Auth.js), Prisma schema, PostgreSQL on Supabase. ✅ |
| **Phase 3 — Generation** | Claude API integration, streaming chapter generation, feedback-aware prompts. ✅ |
| **Phase 4 — Polish** | Spanish localisation, performance, error handling. ✅ |
| **Phase 5 — Notifications** | Notify the user when a new chapter/story is available via email and WhatsApp. |
| **Phase 6 — Guest Flow** | Guest user: straight/anonymous story creation (first chapter) without signing in. Sign-up is required to unlock Chapter 2. On authentication, guest user's story is migrated to the new user's account. Requires nullable `userId` on `Story`, a guest token field, and moving `/story/new` outside the auth guard. |
| **Phase 7 — Showcase stories** | Incorporate showcase stories for every genre to augment new user retention. |
| **Phase 8 — Reward system** | Accumulation of points by, e.g., inviting friends, first story completed, etc. These points can be spent on unlocking chapters inmediately or alternating endings. |
