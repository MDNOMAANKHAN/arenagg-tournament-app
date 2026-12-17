-- Tournament rounds, configurable prize pool and verified prize publication.
-- Apply in Supabase SQL Editor after the existing tournament-engine migrations.

alter table public.tournament_results
  add column if not exists match_id uuid references public.matches(id) on delete cascade;

-- Preserve existing legacy tournament-level results while allowing one result per
-- approved team per match/round. New round results always carry match_id.
alter table public.tournament_results
  drop constraint if exists tournament_results_tournament_id_registration_id_key;

create unique index if not exists tournament_results_match_registration_uidx
  on public.tournament_results(match_id, registration_id)
  where match_id is not null;

create index if not exists tournament_results_tournament_match_idx
  on public.tournament_results(tournament_id, match_id);

create table if not exists public.tournament_prize_tiers (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  label text not null check(char_length(trim(label)) between 1 and 60),
  amount numeric(12,2) not null check(amount >= 0),
  sort_order integer not null default 1 check(sort_order > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(tournament_id, sort_order)
);

create table if not exists public.tournament_prize_awards (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  registration_id uuid not null references public.registrations(id) on delete cascade,
  prize_tier_id uuid references public.tournament_prize_tiers(id) on delete set null,
  award_label text not null check(char_length(trim(award_label)) between 1 and 80),
  amount numeric(12,2) not null check(amount >= 0),
  payment_status text not null default 'pending' check(payment_status in('pending','processing','paid')),
  payment_reference text,
  published boolean not null default false,
  published_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(tournament_id, registration_id, award_label)
);

create index if not exists tournament_prize_tiers_order_idx
  on public.tournament_prize_tiers(tournament_id, sort_order);
create index if not exists tournament_prize_awards_public_idx
  on public.tournament_prize_awards(tournament_id, published, registration_id);

alter table public.tournament_prize_tiers enable row level security;
alter table public.tournament_prize_awards enable row level security;
revoke all on public.tournament_prize_tiers, public.tournament_prize_awards from anon, authenticated;
grant select, insert, update, delete on public.tournament_prize_tiers, public.tournament_prize_awards to authenticated;

drop policy if exists prize_tiers_admin_all on public.tournament_prize_tiers;
create policy prize_tiers_admin_all on public.tournament_prize_tiers
  for all to authenticated using(public.is_admin()) with check(public.is_admin());

drop policy if exists prize_awards_admin_all on public.tournament_prize_awards;
create policy prize_awards_admin_all on public.tournament_prize_awards
  for all to authenticated using(public.is_admin()) with check(public.is_admin());

-- Public awards are visible only after the tournament is completed AND the
-- organizer explicitly publishes the award. Never expose draft prize tiers.
create or replace view public.prize_awards_public
with (security_barrier = true) as
select a.tournament_id, t.title as tournament_title, r.team_name,
       a.award_label, a.amount, a.payment_status, a.published_at, a.paid_at
from public.tournament_prize_awards a
join public.tournaments t on t.id = a.tournament_id
join public.registrations r on r.id = a.registration_id
where t.status = 'completed'
  and r.status = 'approved'
  and a.published = true;

grant select on public.prize_awards_public to anon, authenticated;

-- Rebuild public results as round-aware cumulative standings. Only published
-- result rows are included; per-round admin drafts remain private.
create or replace view public.results_public
with (security_barrier = true) as
select tr.tournament_id, t.title, g.name as game_name, g.slug as game_slug,
       r.team_name, min(tr.placement) as placement,
       sum(tr.points)::integer as points, sum(tr.kills)::integer as kills
from public.tournament_results tr
join public.tournaments t on t.id = tr.tournament_id
join public.games g on g.id = t.game_id
join public.registrations r on r.id = tr.registration_id
where tr.published = true and r.status = 'approved'
group by tr.tournament_id, t.title, g.name, g.slug, r.id, r.team_name;

-- Admin-only management is enforced by RLS above. The public view intentionally
-- contains only published awards and no player contact/game IDs/payment evidence.
