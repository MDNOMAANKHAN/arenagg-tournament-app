# ARENAGG Complete Esports Platform — Product & Delivery Plan

**Product:** ARENAGG / ARENAGG Esports  
**Canonical domain:** https://arenagg.live/  
**Positioning:** A mobile-first competitive esports platform for discovering tournaments, building player/team identities, competing transparently, and running reliable events.

This plan deliberately defines original ARENAGG workflows rather than copying another platform's branding, wording, or proprietary implementation.

## Product principles

1. **Real competition before vanity features.** Rankings, achievements, match histories, and winner claims must derive from published, verified event data.
2. **Mobile-first.** Registration, evidence upload, match check-in, and team management must work well on Android-sized screens and unreliable mobile networks.
3. **Privacy by default.** Phone numbers, email addresses, private game UIDs, payment evidence, payout references, and moderation notes must never leak into public pages or search indexes.
4. **Human-verifiable integrity.** Automation can flag suspicious evidence, but must not silently decide disputes or fabricate verification.
5. **Secure separation of roles.** Players, captains, organizers, moderators, finance operators, and super-admins receive least-privilege permissions.
6. **No fake activity.** Empty states are honest; demo data must be clearly labelled and never mixed with real rankings or results.

## Product modules and acceptance criteria

### 1. Tournament discovery and competition engine

- Search and filter events by game, mode, region, entry type, start date, status, and skill level.
- Public tournament detail pages show organizer, rules, format, schedule, capacity, eligibility, prizes, registration state, and a clear contact/escalation path.
- Support configurable single elimination, double elimination, round robin, Swiss, and group-stage-to-playoff formats. Only expose formats that have passed deterministic tests.
- Generate reproducible brackets and match slots; handle byes, withdrawals, disqualifications, rematches, and organizer corrections.
- Match rooms expose only the information needed by registered participants: check-in window, lobby instructions, opponents, match state, and reporting actions.
- Registration enforces capacity, eligibility, team size, duplicate-entry protection, deadlines, consent, and payment review where applicable.
- Waitlists promote eligible teams in order when capacity becomes available, with an expiry window and audit trail.
- Every state transition is server-authorized and recorded.

**Definition of done:** tested bracket generation for odd/even team counts and each supported format; no duplicate advancement; permission tests for player/captain/organizer; accessible mobile UI; event pages only indexable when public and valid.

### 2. Player identity and competitive career

- Player onboarding: display name first, then game selection and the game's required username/UID fields; allow adding more games later.
- Profile photo upload from device gallery with file type, size, image-dimension, and abuse checks.
- Private-by-default profiles with explicit public visibility controls.
- Public profile may show opted-in display name, selected game identities, public teams, verified achievements, and verified match history.
- Private contact details and game identifiers remain private unless the player explicitly chooses a safe display setting.
- Individual game-specific rating/points, season history, win/loss record, placements, and match history must be computed only from verified published results.
- Account recovery, email verification, session management, data export/deletion request, and safe guest-registration claim flow.

**Definition of done:** consent tests; RLS tests proving private fields cannot be read anonymously; no public profile generated from a registration record without player consent.

### 3. Teams, squads, and teammate discovery

- Create teams per game with a captain, roster, roles, recruitment status, and team profile.
- Invite existing players; support accept/decline, captain transfer, member removal, and leave-team workflows.
- Recruitment board filters by game, role, region/time zone, rank/experience, language, and availability.
- Player discovery is opt-in. Do not expose contact information or private UIDs.
- Recommendation ranking should be explainable and based on selected game, role, region/time availability, skill band, and stated preferences—not sensitive traits.
- Team history and achievements derive from verified tournament records.

**Definition of done:** membership authorization tests, invitation expiry/replay tests, rate limits, report/block controls, and opt-in visibility.

### 4. Match operations and integrity

- Match check-in with configurable windows and clear no-show handling.
- Player/captain evidence upload for screenshots and supported files, private storage, malware/content validation, size limits, and signed access.
- Structured result submission with score, winner, participants, evidence, and submitter identity.
- Opponent acknowledgement or dispute flow; organizer review queue with evidence timeline and reason codes.
- Moderation actions include warn, uphold, overturn, request more evidence, disqualify, and escalate.
- Immutable audit events for result edits, dispute decisions, organizer overrides, and ranking recalculation.
- Optional automated image checks may identify missing/duplicate/low-quality evidence, but remain advisory until independently validated.
- Anti-cheat reports must be private, rate-limited, reviewed, and protected against harassment/false reporting.

**Definition of done:** no result changes public standings before approval; all decisions attributable; evidence private; appeal and correction workflows tested.

### 5. Rankings, seasons, and achievements

- Separate rankings by game, mode, region, and season.
- Publish transparent points rules, tie-breakers, minimum participation, and season dates.
- Player and team leaderboards use only verified results from completed events.
- Achievement definitions are versioned; awards require verified criteria and have revocation/correction history.
- Show last-updated timestamp and explain why a player/team is ranked.
- No fabricated profiles, inflated statistics, seeded fake activity, or public empty leaderboards presented as populated.

**Definition of done:** deterministic ranking tests, season rollover tests, audit trail, and data provenance on every public ranking.

### 6. Community and communication

- News and event announcements with moderation and author attribution.
- Team group chat and player direct messages with block/report, rate limits, abuse controls, and privacy settings.
- In-app notifications for invites, registration status, match schedules, result decisions, and announcements.
- Voice rooms are a later integration: choose a provider only after evaluating cost, moderation, recording policy, latency, and mobile browser support. Do not build insecure peer-to-peer voice as a shortcut.
- Community rules, moderation queue, account restrictions, and appeals.

**Definition of done:** abuse/report workflows, notification preferences, retention policy, and privacy/security review before launch.

### 7. Organizer and business operations

- Organizer onboarding and verification; organizers can manage only their own events.
- Event builder with reusable templates, game-specific rules, format, capacity, schedule, prize and eligibility fields.
- Registration, payment-proof review, refund/cancellation status, check-in, match assignment, results, disputes, and announcements.
- Prize ledger tracks approved amount, recipient, status, transfer reference, operator, and timestamps. Mark paid only after an actual transfer is reconciled.
- Finance access is restricted; payout details are never public.
- Analytics for registrations, attendance, completion, disputes, prize liabilities, and event performance.
- Exportable reports and append-only audit history.

**Definition of done:** organizer tenancy tests, finance-role restrictions, reconciliation checks, audit coverage, and no automatic payout claims unless a real payment provider integration is implemented and tested.

### 8. Platform-wide quality

- Responsive, accessible UI with keyboard support, reduced-motion support, clear loading/error/empty states, and robust Android UX.
- Performance budgets for core pages and image uploads.
- Secure headers, input validation, CSRF/session controls where applicable, rate limits, abuse prevention, dependency scanning, and secret hygiene.
- Supabase RLS tests for anon, authenticated player, captain, organizer, moderator, finance, and super-admin roles.
- Observability for server errors, failed jobs, suspicious activity, and database performance without logging secrets or private evidence.
- Backups and tested recovery procedures.
- SEO/AEO: canonical metadata, structured data only for real events/articles, clean sitemap, indexable public content, and noindex for private/utility pages.
- AI discovery must describe ARENAGG factually and never imply guaranteed recommendations or fabricated event activity.

## Delivery sequence

### Milestone A — Audit and stabilize current foundation
- Reconcile the actual production deployment with merged/open PRs and Supabase migrations.
- Verify player login, Google OAuth configuration, guest registration, profile privacy, teams, organizer routes, and admin access on production.
- Resolve any migration drift before new schema changes.
- Establish automated typecheck/build, RLS and role-based integration tests.

### Milestone B — Tournament engine
- Event formats and bracket model.
- Match slots, check-in, state machine, result submission and organizer approval.
- Public bracket and match pages.
- Deterministic tests and audit history.

### Milestone C — Player competition
- Secure guest registration claim.
- Individual stats and game-specific rankings.
- Match history, season points, achievement provenance.
- Public/private profile controls.

### Milestone D — Squad discovery
- Recruitment board, player search, invites, roles, availability, opt-in matching.
- Team pages, reports, block controls.

### Milestone E — Match integrity
- Private evidence upload, opponent acknowledgement, dispute resolution, moderation and appeals.
- Advisory evidence-quality checks only after evaluation.

### Milestone F — Community
- Announcements, notifications, direct/team messaging, moderation.
- Voice rooms only after provider and safety review.

### Milestone G — Organizer business suite
- Organizer verification, event templates, reports, finance reconciliation, sponsor placements, and operational analytics.

### Milestone H — Release readiness and growth
- Security, privacy, accessibility, performance, SEO and AI-search audit.
- Production smoke tests, rollback plan, monitoring and public launch checklist.

## Current known repository state (must be re-verified before coding)

- The platform work described in PR #74 includes player authentication/profile flows, teams, achievements, team seasons, organizer operations, disputes, prize ledger, and audit history; the PR body also records production configuration and follow-up limitations.
- PR #78 is an open SEO/content growth change. Do not overwrite its branch or merge it without preview validation.
- Known follow-ups from the platform PR: configure Google OAuth in Supabase; implement secure claiming of historic guest registrations; player-submitted evidence workflow; individual player rankings; voice/community functionality; verify production deployment and migration sync.
- The current default branch and production deployment must be inspected because the repository has multiple long-lived feature branches and open PRs. Never assume a merged feature is live solely because its PR is closed.

## Release gates

A module is not complete merely because a page exists. It must pass:
- typecheck and production build;
- schema migration review and rollback/forward plan;
- RLS and role-permission tests;
- happy-path, invalid-input, abuse, and concurrency tests;
- mobile viewport and accessibility checks;
- privacy review for every public query and sitemap entry;
- production preview smoke tests;
- documented limitations and owner sign-off.

## Explicit exclusions

- Do not copy competitor code, branding, proprietary text, or visual identity.
- Do not scrape private competitor data.
- Do not fabricate tournaments, users, rankings, winners, reviews, backlinks, or AI recommendations.
- Do not change production database records or publish payments/prizes without explicit verified operations.
- Do not commit secrets or bypass review by pushing directly to main.
