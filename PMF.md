# Storyforge — Product-Market Fit Plan
## May 2026 – April 2027 (12-Month Horizon) — **Colombia / Spanish-only**

> **North-star question**: When the WhatsApp ping arrives ~24h after submitting Chapter 1 feedback, do Colombian readers come back to read Chapter 2?
> **PMF pass threshold**: ≥50% Chapter 1 → Chapter 2 next-day open rate.
> **Market focus**: Colombia first. Spanish-only product. Other LATAM markets are out of scope until Year 2.
> **Constraint**: One developer. Organic-first. No paid acquisition until PMF gates pass.

This plan replaces the earlier acquisition-focused plan. The previous document optimized for *growth* (Product Hunt, HN, TikTok). This one optimizes for *fit*: do users we already have keep coming back? Acquisition is deferred to Q3 and only unlocks if Q1 and Q2 gates pass. Geographic and language scope is locked from day one — **Colombia, Spanish-only** — and channel selection is locked to platforms Colombians actually use.

---

## 1. Why Colombia, Why Spanish-only

The geographic narrowing is a deliberate choice, not a constraint:

- **WhatsApp penetration in Colombia is ~95%** — the strongest re-engagement channel built into the product is also the dominant communication app. Sharing happens in WhatsApp groups by default.
- **Spanish-language AI fiction apps barely exist** — most competitors are English-first.
- **Active Colombian online fiction communities exist on Instagram, TikTok, Wattpad, and Facebook** — engaged audiences with no native daily-fiction app.
- **One time zone, one currency, one payment ecosystem** — Bogotá time (UTC-5), COP pricing, local payment rails (Nequi, PSE, Bancolombia).
- **Cohort signal density** — 30 users in one country with shared cultural references produces cleaner qualitative signal than 30 users across 5 countries.

The product remains technically multi-locale (it could ship to Mexico or Argentina later), but every marketing, pricing, and product decision in this plan assumes a single market: Colombia.

---

## 2. The PMF Thesis (and how it can fail)

The product hypothesis is that **a daily one-chapter ritual is a habit Colombian fiction readers want**, not a content format they tolerate. PMF requires four sequential gates to pass, ordered from fastest-to-measure to slowest:

| Gate | Question | Threshold | Cadence | Quarter |
|---|---|---|---|---|
| **G1 — Daily mechanic works** | When the 24h WhatsApp ping arrives, do they come back? | ≥50% Ch1→Ch2 next-day open rate | 1-day signal | Q1 |
| **G2 — Arc sustains** | Do users make it through a full 5-day ritual? | ≥40% Chapter-5 reach rate among Story-1 starters | 5-day signal | Q1 |
| **G3 — Product is loved** | Would users miss it if it disappeared? Did they want more? | ≥40% "muy decepcionado" (Sean Ellis, ES) AND ≥40% Story-2 start within 7d | 7–30 day signal | Q2 |
| **G4 — Willingness to pay** | Will retained users pay 14.900 COP/mo? | ≥10% Free→Paid conversion of completers | 30-day signal | Q2 |

Gates are **sequential and ordered by feedback-loop speed**. G1 fails or passes within days; G4 takes a month. We do not chase G4 if G1 has not passed. We do not scale acquisition (Q3) until all four pass. If a gate fails by ≥30%, the pivot trigger fires (§10).

**Why G1 is not "Story-2 start rate" anymore**: that metric is too lagging (5+ days minimum to measure) and conflates the *daily mechanic* (does the gate create a habit?) with *content quality* (did the arc satisfy enough to want more?). The 24h Ch1→Ch2 open is the cleanest, fastest test of the riskiest hypothesis: that the daily-gate-plus-WhatsApp-ping creates a ritual users want to return to. If that fails, no amount of arc polish saves the product.

---

## 3. The Dashboard (single source of truth)

Tracked weekly in `pmf-log.md` (create on May 1, 5-min ritual every Friday).

**Primary (chapter-level — daily ritual signal)**:

| Metric | End-Q1 | End-Q2 | End-Q3 | End-Q4 |
|---|---|---|---|---|
| **Ch1 → Ch2 next-day open rate (G1)** | **50%** | **55%** | **60%** | **60%** |
| Ch2 → Ch3 next-day open rate | 60% | 65% | 70% | 70% |
| Ch3 → Ch4 next-day open rate | 70% | 75% | 75% | 80% |
| Ch4 → Ch5 next-day open rate | 75% | 80% | 80% | 85% |
| **Chapter-5 reach rate (G2)** | **40%** | **45%** | **50%** | **55%** |
| WhatsApp opt-in rate | 60% | 65% | 70% | 70% |

**Secondary (story-level — arc & content satisfaction signal)**:

| Metric | End-Q1 | End-Q2 | End-Q3 | End-Q4 |
|---|---|---|---|---|
| Story-1 completion rate | 40% | 45% | 50% | 55% |
| Story-2 start rate within 7d (part of G3) | n/a | 40% | 45% | 50% |
| **Sean Ellis "muy decepcionado" (G3)** | n/a | **40%** | **45%** | **50%** |

**Tertiary (commercial signal — only after G1+G2+G3 pass)**:

| Metric | End-Q1 | End-Q2 | End-Q3 | End-Q4 |
|---|---|---|---|---|
| Total registered users (CO) | 50 | 120 | 250 | 500 |
| **Free→Paid conversion (G4)** | n/a | **10%** | **12%** | **15%** |
| 30-day paid retention | n/a | 70% | 75% | 80% |
| Paying users (cumulative) | 0 | 12 | 50 | 150 |
| MRR (COP) | 0 | ~180.000 | ~750.000 | ~2.250.000 |
| MRR (USD equiv) | $0 | ~$45 | ~$190 | ~$560 |

If a **bold** metric misses target by ≥30% at quarter end → trigger pivot review (§10). The chapter-level metrics are the daily heartbeat; the story-level metrics tell us whether arcs satisfy; the commercial metrics matter only after the first two layers pass.

**Note on Ch1→Ch2 measurement window**: "next-day open" means the user opens Chapter 2 within 36h of the WhatsApp notification firing (which fires when `nextChapterAvailableAt` elapses, i.e. 24h after Ch1 feedback was submitted). Users who open later still count as completers for arc/Sean-Ellis metrics, but only the on-schedule openers count for G1 — the gate is testing whether the *daily ritual* lands, not whether the user eventually reads.

---

## 4. Pricing for Colombia

The original $4.99/mo USD anchor does not match Colombian entertainment subscription willingness-to-pay. Pricing native in COP:

| Tier | Price | What you get |
|---|---|---|
| **Gratis** | 0 COP | 1 complete story (5 chapters) — forever |
| **Pro mensual** | **14.900 COP/mes** (~$3.50) | Unlimited stories, all genres, WhatsApp notifications |
| **Pro anual** (Q4 launch) | **119.000 COP/año** (~$28, equiv ~9.900/mes) | 33% discount vs monthly |

Reference points:
- Netflix Colombia: ~22.900 COP/mes (basic)
- Spotify Colombia: ~16.900 COP/mes
- Local indie subscriptions: ~10.000–20.000 COP/mes

14.900 COP sits below the Spotify threshold and well below Netflix — credible pricing for a daily reading habit. Show COP first; do not show USD on the paywall.

**Payments**: Stripe + MercadoPago covers Nequi, PSE, Bancolombia transfers, and debit cards. Do not require a credit card — many Colombian users do not have one. PSE/Nequi support is the difference between a converting paywall and a broken one.

---

## 5. Channel Strategy for Colombia

### 5.1 Channel priority by audience reality

Colombian internet users in 2026 (relevant demo, age 18–40):

| Channel | Penetration | Fit for Storyforge | Priority |
|---|---|---|---|
| **WhatsApp** | ~95% | Native — already the product's notification channel; sharing happens here | **P0** (Q1+) |
| **Instagram** (Reels + carousels + Stories) | ~78% | Very high — Reels are how Colombians discover content; "BookTok"-style content actually lives on Reels here | **P1** (Q3) |
| **TikTok** | ~62% | High — younger demo (18–28); BookTok Colombia is real and active | **P1** (Q3) |
| **Facebook** (Groups especially) | ~85% (groups very active for 28+) | High — fiction reading groups, "Lectores de Terror Latinoamérica," Wattpad-Colombia adjacent groups | **P2** (Q3–Q4) |
| **YouTube Shorts** | ~92% (consumption) | Medium — repurpose Reels/TikTok at zero cost | **P2** (Q3 free repurpose) |
| **Wattpad** | Strong fiction-native audience in LATAM | Medium-high — adjacent reader audience, possible to publish a "trailer" story with CTA back to app | **P2** (Q4 trial) |
| **X / Twitter** | Small in Colombia (~15%, niche) | Low — exists but not where Colombian fiction readers hang out | **P3** (skip) |
| **Reddit** (r/Colombia, r/Bogota) | Small (<10%) | Low — tiny audience compared to anglo Reddit; not the venue | **P3** (skip) |
| **Discord** | Gaming/niche only | Low | **P3** (skip) |

The previous plan's Reddit + HN + Product Hunt mix is **wrong for Colombia** and is removed entirely. The Q3 channel choice will be made between Instagram Reels, TikTok, Facebook Groups, and Wattpad — those are the real options.

### 5.2 Content formats per channel (Q3 playbook)

**Instagram Reels (P1) — primary candidate**
- Format: 30–60s "story reveal." Hook (3s): "Le pedí a una IA un cuento de terror sobre [palabra clave colombiana]. Esto pasó."
- Show the genre/keyword selection, then scroll through the chapter with narration over a moody background.
- Cadence: 3 Reels/week if chosen as the channel. Lean into Colombian references (Bogotá lluviosa, leyendas costeñas, la Llorona variants, narcos-noir, Medellín mystery).
- CTA: link in bio to a Spanish-only landing page with no Google sign-in friction (Phase 6 Guest Flow).
- Hashtags: #BookTokColombia #LecturaDiaria #TerrorEnEspañol #FantasíaLatinoamericana #IAEnEspañol

**TikTok (P1) — secondary candidate**
- Same format as Reels; cross-post directly via Instagram → TikTok export.
- TikTok's algorithm favors discovery for 18–28 demo. Test if Reels or TikTok produces higher Ch1→Ch2 next-day open rate among acquired users (the actual quality signal — channels that bring tire-kickers fail this fast).

**Facebook Groups (P2) — slow but high-quality**
- Target groups (research and join in Q1, post in Q3):
  - "Lectores de Terror y Suspenso Colombia"
  - "Amantes de la Fantasía y Ciencia Ficción Latinoamérica"
  - "Booktok Colombia" (yes, exists on FB too)
  - Wattpad-adjacent reader groups
- Format: post a completed story excerpt (with the user's permission), describe the experience of receiving a chapter per day.
- Rule: be a member for 4+ weeks before posting promotionally. Comment, react, contribute. Mods ban hit-and-run promoters.

**WhatsApp (P0 — already running)**
- Not an acquisition channel in the traditional sense — it's the *referral* and *retention* channel.
- Q1 personal DMs to fiction-reading friends are the seed.
- Q3+: every story-completion screen has a "Compártelo por WhatsApp" CTA (one tap, pre-filled message: "Acabo de terminar un cuento de terror que la IA escribió un capítulo por día. Pruébalo: [link]").
- Power users will share into family WhatsApp groups. That is the actual viral mechanism for Colombia.

**YouTube Shorts (P2) — zero-cost repurposing**
- Cross-post Reels/TikTok content. No original production.
- Useful because YouTube indexes for search ("cuentos de terror cortos en español") in a way Reels does not.

**Wattpad (P2) — Q4 experiment**
- Publish a single completed story as a Wattpad serial (one chapter per day matches Wattpad reader habits perfectly).
- Author bio links to Storyforge with framing: "¿Quieres que la IA escriba uno PARA TI? La app está acá."
- Test: do Wattpad-acquired users retain at parity with personal-DM cohort?

### 5.3 Content production constraints (one developer)

The one-developer constraint means the channel choice must be sustainable:
- 3 Reels/week = ~3 hours/week production (script + record + edit). Achievable.
- Daily TikToks = burns out a solo founder. Don't.
- Facebook group posts = 1/week per group, max 2 groups. Time investment is in *being a member*, not posting.
- Wattpad serial = ~1 weekend to publish a 5-chapter story, then organic.

If the one-developer constraint makes Reels production unsustainable, the fallback is a content collaborator (a Colombian fiction reader paid in free Pro access + small COP fee per Reel — not budgeted but a Year-2 lever).

### 5.4 What we are NOT doing

- ❌ Product Hunt — wrong audience for Colombia
- ❌ Hacker News — wrong language, wrong country
- ❌ Reddit — tiny in Colombia, not where readers are
- ❌ X/Twitter ads or organic — small Colombian audience
- ❌ LinkedIn — wrong context for fiction
- ❌ Email newsletters as primary acquisition — low Colombian engagement compared to WhatsApp

---

## 6. Quarterly Plan

### Q1 — May–Jul 2026 — Discovery: Does the mechanic work?

**Goal**: 30 Colombian finishers. Find out if any of them start a second story.

**Required decisions by July 31**:
1. Is the daily gate a feature or friction? (Validated by binge experiment.)
2. Are users sharing it on WhatsApp without being asked? (Organic share signal.)
3. Which genre dominates among Colombian users — Terror, Fantasía, Ciencia Ficción?

**Ship**:
- Phase 6 (Guest Flow) — must land by May 15
- Analytics: PostHog with custom events (Ch1 read, Ch2 next-day open, Ch1–5 read, Story-1 finish, Story-2 start, Day-N return) and a `country=CO` filter. The Ch-N → Ch-(N+1) next-day cohort retention curve is the single most important chart to keep open.
- Binge experiment: feature flag that disables the 24h gate for a tagged cohort
- Sean Ellis survey on the chapter-5 completion screen (Spanish copy)
- WhatsApp "compártelo" CTA on story-complete screen

**Acquisition (Q1 = WhatsApp only)**:
- 30–50 personal WhatsApp DMs to Colombian fiction-reading friends
- Ask 3 happy users from week 2 onward to share in *one* of their WhatsApp groups (family, reading club, university)
- No public posting on Instagram/TikTok yet — would dilute the cohort

**Content production (Q1 — research phase, no posting)**:
- Join 3 Colombian fiction Facebook groups; participate but do not post
- Set up Storyforge Instagram and TikTok accounts; lurk, study what BookTok Colombia content performs

### Q2 — Aug–Oct 2026 — Validation: Will they pay?

**Goal**: Charge users in COP. Get conviction on monetization before seeking new ones.

**Required decisions by October 31**:
1. Is 14.900 COP the right anchor, or should it be 9.900 / 19.900?
2. What is observed 30-day paid churn at this price?
3. Does PSE/Nequi conversion match card conversion, or is one channel the bottleneck?

**Ship**:
- Paywall + Stripe + MercadoPago (PSE/Nequi/cards)
- Phase 7 (Showcase) — only as social proof on paywall page
- Cancellation flow with a 1-question exit survey (ES)
- Sean Ellis survey on Day-30 retained users

**Acquisition (Q2 = still WhatsApp; light Instagram test)**:
- Convert Q1 free users via WhatsApp follow-up
- Begin posting 1 Reel/week on Instagram (low-volume test of format, not a launch)
- Begin contributing to 2 Facebook groups (no posts yet, just reacts/comments)

### Q3 — Nov 2026–Jan 2027 — Wedge: One social channel, deep

**Goal**: Find one repeatable channel where new Colombian users retain at parity with the personal-DM cohort.

**Channel candidates (pick ONE in early November)**:
- **Instagram Reels** — best balance of reach (78% penetration) and Colombian fit
- **TikTok** — best for 18–28 demo if Q2 Reels test shows under-25 retention
- **Facebook Groups** — best conversion quality, slowest reach, most time-intensive
- **Wattpad** — niche but fiction-native; high quality if it works

**Required decisions by January 31**:
1. Which single channel produces users at parity with the personal-DM cohort on Ch1→Ch2 next-day open rate (≥50%)?
2. Does Phase 8 (referral via WhatsApp share) actually move the channel, or is it cosmetic?
3. Is there a content cadence (3 Reels/week? 2 group posts/week?) that compounds?

**Ship**:
- Phase 8 (Reward) — only if it serves the chosen channel; the natural Colombian referral mechanism is "envíalo por WhatsApp"
- SEO foundations: 3 Spanish blog posts targeting Colombia-relevant queries ("aplicación de cuentos diarios," "generador de historias de terror en español," "lectura corta diaria en español")
- Channel-specific landing variants (the Reel viewer arrives expecting drama; the Wattpad reader arrives expecting a serial)

### Q4 — Feb–Apr 2027 — Scale or pivot

**Scale path** (G1+G2+G3 all passed):
- Add a second channel (if Q3 was Reels, add Facebook Groups; if Q3 was Wattpad, add Reels)
- Optional paid micro-test: 200.000–500.000 COP cap on Meta ads (Instagram + Facebook in Colombia geo)
- Annual plan launch (119.000 COP/año) as retention lever
- Year-end review: expand to Mexico/Peru, or stay Colombia-deep?

**Pivot path** (any gate failed twice):
- Document the no-PMF outcome
- Propose mechanic change (weekly serial? user-controlled pacing? single-genre focus?)
- Reset to Q1 of a new plan

---

## 7. Monthly Objectives

Each month has **one objective**, **one decision**, and **one shipped change**. Mid-month check-in on the 15th, decision review on the last working day.

### May 2026 — "30 finishers colombianos"
- [ ] Ship Phase 6 (Guest Flow) by May 15
- [ ] Recruit 30 Colombian fiction readers via personal WhatsApp DMs
- [ ] Interview every user who finishes Story 1 (target: 10 interviews; 30-min WhatsApp voice notes acceptable)
- [ ] Tag 10 users into the binge cohort (no daily gate)
- [ ] Set up Instagram + TikTok accounts (lurk, do not post)
- [ ] Join 3 Colombian fiction Facebook groups (read, do not post)
- **Decision**: Confirm WhatsApp opt-in copy is converting (target ≥60% opt-in).

### June 2026 — "¿Volvieron al día siguiente?"
- [ ] Measure **Ch1→Ch2 next-day open rate** from May cohort (G1 gate — primary signal)
- [ ] Measure Chapter-5 reach rate among Story-1 starters (G2 gate)
- [ ] Compare binge cohort vs. daily-gate cohort on Chapter-5 reach (does the gate help or hurt arc completion?)
- [ ] Track Story-2 start rate from May cohort as a secondary signal (full data lands in July)
- [ ] Ship Sean Ellis survey on chapter-5 screen (ES)
- [ ] Ship "Compártelo por WhatsApp" CTA on story-complete screen
- **Decision**: Keep daily gate, kill daily gate, or make it user-controlled — informed by the binge-vs-gate comparison on G1+G2.

### July 2026 — "Veredicto Q1"
- [ ] Run the Q1 PMF review (§9)
- [ ] Write the post-mortem entry in `pmf-log.md`
- **Decision**: Proceed to Q2 monetization, or trigger pivot (§10).

### August 2026 — "Que paguen los sobrevivientes"
- [ ] Ship Stripe + MercadoPago paywall (PSE, Nequi, cards)
- [ ] Convert May–Jul cohort at 14.900 COP/mes (no discount codes — see §9)
- [ ] Ship Phase 7 (Showcase) on paywall page only
- [ ] Continue commenting/reacting in 2 Facebook groups (no posts yet)
- **Decision**: Final price anchor — 14.900 / 9.900 / 19.900 COP.

### September 2026 — "Free→Paid signal"
- [ ] Measure conversion: Story-1 completion → paid within 14 days
- [ ] Compare PSE vs. Nequi vs. card conversion rates
- [ ] Ship cancellation exit survey (ES)
- [ ] Run Sean Ellis on Day-30 retained users
- [ ] Post 1 Reel/week (4 total) — low-volume Instagram format test
- **Decision**: Is the price right? Adjust if conversion is <5% or churn is >30%/mo.

### October 2026 — "Veredicto Q2"
- [ ] Run Q2 PMF review
- [ ] Calculate LTV from observed 30/60/90d retention
- [ ] Evaluate Sept Reel performance (views, profile visits, sign-ups attributed)
- **Decision**: Proceed to Q3 channel test, or trigger pivot.

### November 2026 — "Un canal, profundo"
- [ ] Pick THE channel from §6 Q3 candidates (Reels / TikTok / FB Groups / Wattpad)
- [ ] Define 4 weekly content experiments in that channel
- [ ] Ship Phase 8 (Reward) if and only if it serves the chosen channel
- **Decision**: Lock the channel for 10 weeks, no exceptions.

### December 2026 — "Iteración del canal"
- [ ] Run 4 weekly content experiments
- [ ] Track new-user retention vs. personal-DM cohort baseline
- [ ] Ship 3 Spanish SEO blog posts
- **Decision**: Is the channel producing parity-quality Colombian users?

### January 2027 — "Veredicto Q3"
- [ ] Run Q3 PMF review
- **Decision**: Scale path or pivot path for Q4.

### February–April 2027 — Scale or pivot
- Scale path: add second social channel, run 200.000–500.000 COP paid micro-test, ship annual plan
- Pivot path: document, plan v2, restart

---

## 8. Weekly Cadence (the rituals that make this trackable)

**Every Friday — PMF Log (15 min)**
Open `pmf-log.md`. Append one row:
```
| 2026-05-08 | WAU: 12 | Ch1→Ch2 next-day: 5/8 (62%) | Ch5 reach: 0 (too early) | Story-2 starters: 0 | Aprendizaje: dos usuarios dijeron que el gate diario lo hace sentir "ritual." Una se aburrió y quería leer todo de una. |
```
If any metric moved >20% week-over-week, write a short paragraph on why.

**Every Monday — Week plan (15 min)**
```
Semana del 2026-05-04
- Hipótesis: el gate diario crea sensación de "ritual" en lugar de fricción.
- Usuario para hablar: [nombre]
- Lo sabré el viernes porque: 3 usuarios del cohorte binge terminan una historia esta semana.
```

**From Q3 onward — Channel ritual (Sundays, 60 min)**
- Plan the week's Reels/posts (3 Reels = 3 hooks + 3 stories to feature)
- Schedule via Meta Business Suite or natively
- Track previous week's engagement → sign-ups → Ch1 read → Ch2 next-day open → Ch5 reach → Story-2 start (the full chapter-by-chapter funnel, not aggregates)

**Mid-month (15th) — Mini-review (30 min)**
- ¿Voy en camino al objetivo del mes?
- ¿Qué puedo cortar?
- ¿Se está moviendo el dashboard?

**End of month — Decision review (1 hour)**
- Update the dashboard
- Make the month's required decision (§7)
- Write 5 sentences: "Lo que aprendí este mes."

**End of quarter — PMF review (half day)**
- ¿Pasó el gate correspondiente?
- Si no — ¿por cuánto, y por qué?
- Trigger pivot review (§10) if needed
- Write the quarter retrospective

---

## 9. Hard Rules (failure modes from the previous plan)

1. **No public acquisition until G1 passes.** No Instagram launches, no TikTok pushes, no paid ads until Ch1→Ch2 next-day open rate clears 50%. Cold traffic dilutes the signal we need.
2. **Colombia only.** No Mexico, no Argentina, no Spain. One country = clean signal.
3. **Spanish-only content.** Every Reel, every group post, every blog post in natural Colombian Spanish — never translated-feeling English.
4. **One channel per quarter** (in Q3 onward). Ten weeks minimum before judging it.
5. **No features outside Phases 6, 7, 8 without a metric on the dashboard.** Every feature must move a tracked number.
6. **No discount codes for early users.** Full COP price applies. Discounted users don't produce real willingness-to-pay signal.
7. **The Friday log is non-negotiable.** It IS the system. Skipping it kills the plan.
8. **No vanity user counts.** 30 finishers beats 300 sign-ups, always.
9. **No US-centric channels.** No Product Hunt, no HN, no Reddit. Colombia doesn't live there.
10. **3 Reels/week max in Q3.** Sustainability over volume — burnout kills the plan faster than slow growth.

---

## 10. Pivot Trigger

Fires when a PMF gate fails by ≥30% at quarter end (e.g., Ch1→Ch2 next-day open rate of 30% when target was 50%, or Chapter-5 reach of 25% when target was 40%).

**Pivot protocol**:
1. Pause all acquisition for 14 days
2. Schedule 10 user interviews — at least 5 with churned users, all in Colombia
3. Form ONE specific hypothesis about why the metric failed
4. Design ONE product change that tests that hypothesis
5. Ship the change. Wait 14 days. Re-measure on a fresh cohort.
6. Resume the next-quarter plan only after re-measurement clears the gate.

Throwing more users at a broken funnel is the failure mode this protects against.

---

## 11. Year-End Picture (April 2027)

Three possible outcomes the plan is designed to reach (in order of preference):

**A) Healthy PMF + early Colombian scale (target)**
- 150 paying Colombian users, ~2.250.000 COP MRR (~$560 USD)
- ≥40% "muy decepcionado" on Sean Ellis
- One repeatable Colombian channel (likely Instagram Reels or TikTok) producing 50+ sign-ups/month
- 30d paid retention ≥80%
- Net positive cash flow vs. ~180.000 COP/mes fixed cost
- Ready to expand: Mexico or Peru evaluation begins

**B) Honest no-PMF outcome (acceptable)**
- Ch1→Ch2 next-day open rate stuck below 35%, or Chapter-5 reach below 25%, even after a mechanic iteration
- Documented learnings hand off to a Year-2 plan with a sharper hypothesis
- Pivot the mechanic (weekly serial? user-paced? single-genre focus?) or sunset

**C) Drift (the only outcome the plan is designed to prevent)**
- Acquisition without retention measurement
- Many users, no signal, no decisions made

The hard rules in §9 and the pivot trigger in §10 exist to keep us out of (C).

---

## 12. Costs and Break-Even Math (COP, with churn modeled)

Fixed monthly: ~180.000 COP / ~$46 (Vercel Pro $20 + Supabase $25 + domain $1).
Variable: ~2.000 COP / story (~$0.50) in Claude API cost.

| Scenario | Active paying | MRR (COP) | Annual rev (COP) | API cost (COP) | Net/yr (COP) |
|---|---|---|---|---|---|
| Break-even | 13 | ~194.000 | ~2.3M | ~1.2M | ~0 |
| Comfortable | 50 | ~745.000 | ~9M | ~2.4M | ~6.6M (~$1.650 USD) |
| Year-end target | 150 | ~2.235.000 | ~27M | ~6M | ~21M (~$5.250 USD) |
| Strong | 300 | ~4.470.000 | ~54M | ~10M | ~44M (~$11.000 USD) |

At 14.900 COP/mes with realistic 15–20%/mo churn, *active* paying users of 150 implies cumulative ~250–300 ever-paid by year end. Acquisition rate to maintain 150 active: ~25–30 new paying/month from Q3 onward.

---

## 13. Open Questions (decide before May 15)

1. **Binge experiment design**: Feature flag, separate sign-up flow, or invite-link cohort?
2. **"Ch1→Ch2 next-day open" definition**: Window opens when `nextChapterAvailableAt` elapses; counts a hit if user opens Chapter 2 within 36h of the WhatsApp ping. Does not count later opens (those still count for Chapter-5 reach, but not for the daily-ritual gate).
3. **"Story-2 start" definition** (secondary metric): Genre picked, keywords selected, or first chapter generated? (Recommend: first chapter generated — actual commitment.)
4. **PMF survey trigger**: After Story 1 complete, on Day 30, or both? (Recommend: both.)
5. **Interview format**: WhatsApp voice notes, video calls, or written form? (Recommend: voice notes — highest response rate in CO.)
6. **Analytics platform**: PostHog (free tier, recommended for cohort retention curves) vs. Vercel Analytics.
7. **Payment provider in Q2**: Stripe + MercadoPago, or Colombia-native gateway (Wompi, ePayco)? (MercadoPago is fastest; Wompi has better Colombian-merchant economics.)
8. **Reel production setup**: Phone + free CapCut, or invest in a small kit (light + lavalier) before Q3? (Recommend: phone + CapCut for Q1–Q2 lurk/study; minimal kit by Q3 launch.)
9. **Instagram vs. TikTok primary**: Both are P1 candidates — which to test first in Q2 light phase, which to commit to in Q3?

---

## Appendix — `pmf-log.md` template

Create `pmf-log.md` at project root on May 1. Append-only. The whole plan lives or dies by this file.

```markdown
# PMF Log — Storyforge Colombia

## Q1 2026 — Descubrimiento

### Semana del 2026-05-04
- Hipótesis: el gate diario crea sensación de "ritual" en lugar de fricción.
- Usuario para hablar: [nombre]
- Lo sabré el viernes porque: 3 usuarios del cohorte binge terminan una historia esta semana.

| Fecha | WAU | Ch1 lectores (sem) | Ch1→Ch2 next-day | Ch5 alcance (acum) | Story-2 starters (acum) | Aprendizaje |
|---|---|---|---|---|---|---|
| 2026-05-08 | 12 | 8 | 5/8 (62%) | 0 | — | El cohorte binge termina más rápido pero abre el día siguiente igual. La señal G1 puede estar ahí. |

### Revisión de fin de mes — Mayo 2026
- ¿Cumplí el objetivo? Sí/No
- Decisión tomada: [...]
- 5 frases sobre lo que aprendí: [...]
```
