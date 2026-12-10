# ARENAGG platform evolution — hybrid esports architecture

Status: Stage 0 proposal and implementation guardrails  
Owner: ARENAGG  
Scope: Free Fire MAX, BGMI and Valorant

## Product decision

ARENAGG will use a **hybrid player model**:

- Guest registration remains available. A player must not need an account merely to enter a tournament.
- Optional player accounts unlock a persistent profile, verified game identities, team membership, achievements and match history.
- A guest may later claim/link their existing registrations only after proving control of the registration (for example, a one-time verification sent to the already-registered contact). Never link records by matching a name or gaming ID alone.
- Existing registration codes and organizer approval remain valid during rollout.

The goal is a dependable community competition platform first, with social and competitive features added only after the operational data is trustworthy.

## Existing system to preserve

The current application already has games, tournaments, registrations, registration members, matches, tournament results, admin roles and an admin activity log. The existing registration RPC performs capacity and duplicate checks atomically. Public tournament/result read models intentionally omit private registration data.

Do not replace these flows or weaken their controls. In particular:

- Keep payment proofs, UTRs, phone numbers, registration codes and private gaming IDs out of public read models and public profile pages.
- Keep organizer/admin access server-authorized and constrained by the existing admin role model.
- Keep registration eligibility fail-closed: only an open, future tournament with available capacity can accept a registration.
- Do not silently convert existing guest records into claimed player accounts.
- Do not change existing terms, refund disclosures, payment recipients or payment processing as part of the player-platform rollout.
- Do not introduce a wallet, stored balance, automated prize payout or cash-out feature in these stages.

## Target domain model

The following is a target model, not a claim that these tables already exist. Introduce it incrementally through additive migrations after the relevant stage is reviewed.

### Player identity

- `player_profiles`: one row per opted-in authenticated player; references `auth.users`, with a unique public handle, display name, avatar path and profile visibility setting.
- `player_game_accounts`: player-to-game identity records; stores game-specific handle/UID, verification state and verification timestamp. A game identity must be unique within its game where publisher rules and available identifiers allow.
- `player_registration_links`: auditable claims connecting an authenticated player to a historical guest registration member, with verification method, state and timestamps. No fuzzy or automatic name-based matching.

### Teams

- `teams`: stable team identity, public name/slug, owner and visibility.
- `team_memberships`: player, team, role, status and membership dates. Membership changes must be authorized by the player/team owner.
- `registration_roster_snapshots`: preserve the exact roster submitted for each competition. Later team roster edits must never rewrite a historical tournament entry.

### Competition operations

- Keep `tournaments` as the event source of truth. Add explicit format/bracket fields only when the product supports and validates the format.
- Add match participation/slot records to associate approved registrations with matches and bracket positions.
- Keep result submission separate from result publication. Organizer verification is required before public standings change.
- Add dispute records with status, evidence reference and resolution audit fields. Restrict evidence to authorized organizers and involved participants.
- Keep season points and leaderboard aggregates derived from published, verified results. Never let a client write its own points, placement or achievement.

## Rollout stages and acceptance gates

### Stage 0 — architecture and guardrails (this change)

- Record the hybrid model, domain boundaries, migration order and security rules.
- No production schema, auth, payment or registration behavior changes.
- Gate: architecture reviewed before schema work begins.

### Stage 1 — competition operations foundation

- Review current tournament lifecycle and normalize public labels without changing existing stored status values.
- Add match slots/participants, structured result submission and dispute workflow using additive schema changes.
- Add organizer screens for schedule, bracket/slot assignment, result review and dispute resolution.
- Gate: existing guest registration and payment flow regression tests pass; capacity and duplicate checks remain atomic; only authorized organizers can mutate competition data; published results are verified.

### Stage 2 — optional player accounts

- Add opt-in profile onboarding and private player identity management.
- Add secure claim/link flow for historical guest registrations.
- Keep guest registration as the default-compatible path.
- Gate: account ownership is derived from the authenticated user, never user-editable metadata; RLS is enabled on every exposed table; ownership policies are tested for cross-user access; no private registration fields are exposed.

### Stage 3 — teams and player experience

- Add team creation, invitations, role-based membership and roster snapshots.
- Add public profiles with explicit visibility controls, verified achievements and match history.
- Gate: players can only manage their own profile and authorized teams; public pages expose only intentionally public fields; historical roster/results remain immutable.

### Stage 4 — rankings and seasons

- Derive leaderboards from published verified results with documented scoring rules and tie-breakers.
- Add season lifecycle and recalculation/rebuild capability.
- Gate: deterministic ranking tests, audit trail for corrections, no client-side score writes and clear season rules.

### Stage 5 — polish, integrations and scale

- Improve notifications, accessibility, mobile match-centre experience, moderation and operational monitoring.
- Integrate publisher/game data only through documented, authorized APIs or licensed sources.
- Gate: rate limits, privacy review, error monitoring, load tests and documented fallback behavior.

## Security and privacy invariants

1. Every new table in an exposed schema has RLS enabled before it is exposed.
2. Authenticated role alone is not authorization. Policies must include ownership or an explicit organizer-role check.
3. Never authorize using user-editable `user_metadata`; use server-verified identity and trusted role data.
4. Never expose service-role credentials to the browser.
5. Public profile data is allow-listed; registration contacts, payment proof paths, UTRs and private gaming identifiers remain private.
6. Storage evidence is private and access is checked server-side for the relevant participant/organizer.
7. Use audit events for organizer actions, but exclude contact details, payment references and private identifiers from summaries.
8. Do not delete or rewrite guest registrations when a player claims an account; preserve the original record and record the verified link.
9. Migrations must be additive, reversible where practical, and tested against a copy/staging project before production.
10. No production migration is applied as part of a code-only pull request.

## Delivery discipline

Each stage gets a separate branch and pull request. Each PR must include:

- exact schema/API/UI scope and migration notes;
- authorization and privacy review;
- regression tests for guest registration and existing admin operations;
- typecheck, lint (when configured), production build and targeted tests;
- a preview deployment and manual mobile/desktop verification;
- rollback notes.

A stage is not complete merely because a deployment is READY. It is complete only after checks pass and the preview is reviewed. Production merge/deploy remains a separate explicit release decision.


## Product features explicitly included in the complete scope

The following are committed product requirements, not optional ideas. They are delivered in the stages below, with public/private boundaries enforced.

### Player profiles and team pages
- Public player profile: unique handle, display name, optional avatar, game identities only when the player explicitly chooses to publish them, verified achievements and published competition history.
- Private profile controls: visibility, account settings and identity verification status.
- Public team page: team name/slug, logo, description, roster members who opted into visibility, captain/owner and verified team achievements.
- Team membership uses invitations and acceptance, role permissions and leave/remove flows. A team page must not expose contact numbers, payment data, registration codes or private gaming identifiers.
- Each tournament entry retains an immutable roster snapshot even when the team's current roster changes.

### Leaderboards and seasonal rankings
- Separate rankings by game, competition format and season; do not combine unlike game modes or formats.
- Ranking points are computed only from organizer-verified and publicly published results.
- Publish the scoring formula, eligible events, tie-breakers, season start/end and correction policy.
- Show points breakdown and source tournaments so rankings are explainable.
- Rebuild rankings from verified source results; never trust a client-submitted score or manually editable total.

### Verified tournament achievements
- Award achievement records only from verified published results or explicit organizer approval with an audit reason.
- Achievement types may include champion, finalist, MVP/top performer and participation, but each must have a defined eligibility rule.
- Keep issuer, tournament, evidence/result reference, awarded timestamp and revocation/correction history.
- Distinguish verified achievements from self-reported accomplishments.

### Community announcements and esports news
- Add an editorial publishing workflow for announcements, event updates, tournament recaps and esports news.
- Content records include author/editor, publication state, publish time, updated time, source links and correction history.
- Clearly label ARENAGG announcements versus third-party news; link and attribute external reporting rather than copying it.
- Only authorized editors can publish. Provide report/correction contact and moderation controls.
- Avoid presenting rumors, unverified transfers, results or allegations as facts.

### Organizer and business operations
- Secure organizer dashboard with least-privilege roles (for example, tournament organizer, finance reviewer, editor and super admin); sensitive actions require server-side authorization and audit logging.
- Registration verification queue showing only the minimum data needed for the task. Keep payment proof and UTR access limited to explicitly authorized finance reviewers.
- Payment verification records must distinguish submitted, under review, verified and rejected; a screenshot is evidence, not proof of settlement. Preserve provider transaction references and reviewer/time/reason without exposing them publicly.
- Prize distribution tracking records the announced prize obligation, recipient/eligibility, approval, payout reference, status, timestamps and reconciliation. Do not store card/bank credentials or introduce a wallet. Do not mark a prize paid until a responsible reviewer records and verifies the actual payout.
- Reports and analytics: registrations by event/status, capacity fill, payment review/payout status, match completion, result publication, disputes, season participation and operational trends. Aggregate dashboards should avoid unnecessary personal data.
- Audit history records actor, action, entity, timestamp and reason; exclude passwords, secrets, full payment evidence, UTRs, contact details and private game IDs from general audit summaries. Restrict finance/audit views to authorized roles.

## Updated stage mapping for the complete feature set

- **Stage 1 — competition and organizer foundation:** match slots/brackets, result submission and verification, disputes, organizer dashboard foundations, registration review and payment-verification workflow, role checks and audit events.
- **Stage 2 — hybrid player identity:** optional profiles, private game-account linking, secure guest-registration claim flow and profile visibility settings.
- **Stage 3 — teams and public community:** team pages, invitations/membership, immutable roster snapshots, public profile pages, verified achievements, announcements/news editorial workflow.
- **Stage 4 — competitive progression:** game/format-specific leaderboards, seasonal rankings, published scoring rules, explainable point breakdown and rebuild/correction process.
- **Stage 5 — business operations and scale:** prize distribution ledger/tracking, finance reviewer workflow, reporting/analytics, operational dashboards, notifications, moderation, publisher-authorized integrations and performance/monitoring.

### Business and finance acceptance gates

- Registration approval and payment verification are distinct states and permissions.
- A single organizer cannot silently approve their own sensitive finance action if a second-person review is configured; dual approval is recommended for payouts.
- Prize amounts and payout statuses are visible publicly only when the organization intentionally publishes them; recipient private details and payout references stay restricted.
- All payout changes are auditable and reconcile against actual external payment records.
- Analytics use aggregation/minimization and role-based access; exports are logged and restricted.
- No automated payment collection, wallet, escrow or payout API is introduced without a separate provider, legal and security review.
