-- Private configurable prize pool and round-by-round team scoring.
-- Apply in Supabase SQL Editor after the existing tournament-engine migrations.

create table if not exists public.tournament_round_results (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  match_id uuid not null references public.matches(id) on delete cascade,
  registration_id uuid not null references public.registrations(id) on delete cascade,
  placement integer check(placement is null or placement > 0),
  points integer not null default 0 check(points >= 0),
  kills integer not null default 0 check(kills >= 0),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(match_id, registration_id)
);

create index if not exists tournament_round_results_standings_idx
  on public.tournament_round_results(tournament_id, registration_id, published);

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

alter table public.tournament_round_results enable row level security;
alter table public.tournament_prize_tiers enable row level security;
alter table public.tournament_prize_awards enable row level security;

revoke all on public.tournament_round_results, public.tournament_prize_tiers, public.tournament_prize_awards from anon, authenticated;
grant select, insert, update, delete on public.tournament_round_results, public.tournament_prize_tiers, public.tournament_prize_awards to authenticated;

drop policy if exists round_results_admin_all on public.tournament_round_results;
create policy round_results_admin_all on public.tournament_round_results
  for all to authenticated using(public.is_admin()) with check(public.is_admin());

drop policy if exists prize_tiers_admin_all on public.tournament_prize_tiers;
create policy prize_tiers_admin_all on public.tournament_prize_tiers
  for all to authenticated using(public.is_admin()) with check(public.is_admin());

drop policy if exists prize_awards_admin_all on public.tournament_prize_awards;
create policy prize_awards_admin_all on public.tournament_prize_awards
  for all to authenticated using(public.is_admin()) with check(public.is_admin());

-- Players and visitors see award amounts only after the tournament is completed
-- and the organizer explicitly publishes each award.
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

-- Public cumulative standings include only explicitly published round scores.
create or replace view public.tournament_round_standings_public
with (security_barrier = true) as
select rr.tournament_id, r.id as registration_id, r.team_name,
       sum(rr.points)::integer as total_points,
       sum(rr.kills)::integer as total_kills,
       count(distinct rr.match_id)::integer as rounds_played
from public.tournament_round_results rr
join public.tournaments t on t.id = rr.tournament_id
join public.registrations r on r.id = rr.registration_id
where rr.published = true and r.status = 'approved'
group by rr.tournament_id, r.id, r.team_name;

grant select on public.tournament_round_standings_public to anon, authenticated;
