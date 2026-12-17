-- Publicly announced prize pool, admin-managed round scores and verified awards.
-- Existing tournaments keep working; all new capabilities are additive.

create table if not exists public.tournament_round_results (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  match_id uuid not null references public.matches(id) on delete cascade,
  registration_id uuid not null references public.registrations(id) on delete cascade,
  placement integer check (placement is null or placement > 0),
  points integer not null default 0 check (points >= 0),
  kills integer not null default 0 check (kills >= 0),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (match_id, registration_id)
);

create index if not exists round_results_standings_idx
  on public.tournament_round_results (tournament_id, registration_id, published);

create table if not exists public.tournament_prize_tiers (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  label text not null check (char_length(trim(label)) between 1 and 60),
  amount numeric(12,2) not null check (amount >= 0),
  sort_order integer not null default 1 check (sort_order > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tournament_id, sort_order)
);

create table if not exists public.tournament_prize_awards (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  registration_id uuid not null references public.registrations(id) on delete cascade,
  award_label text not null check (char_length(trim(award_label)) between 1 and 80),
  amount numeric(12,2) not null check (amount >= 0),
  payment_status text not null default 'pending' check (payment_status in ('pending','processing','paid')),
  payment_reference text,
  published boolean not null default false,
  published_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tournament_id, registration_id, award_label)
);

alter table public.tournament_round_results enable row level security;
alter table public.tournament_prize_tiers enable row level security;
alter table public.tournament_prize_awards enable row level security;

revoke all on public.tournament_round_results, public.tournament_prize_tiers, public.tournament_prize_awards from anon, authenticated;
grant select, insert, update, delete on public.tournament_round_results, public.tournament_prize_tiers, public.tournament_prize_awards to authenticated;

drop policy if exists round_results_admin_all on public.tournament_round_results;
create policy round_results_admin_all on public.tournament_round_results
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists prize_tiers_admin_all on public.tournament_prize_tiers;
create policy prize_tiers_admin_all on public.tournament_prize_tiers
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists prize_awards_admin_all on public.tournament_prize_awards;
create policy prize_awards_admin_all on public.tournament_prize_awards
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Announced prize tiers are intentionally public before registration.
create or replace view public.prize_tiers_public
with (security_barrier = true) as
select tournament_id, label, amount, sort_order
from public.tournament_prize_tiers;
grant select on public.prize_tiers_public to anon, authenticated;

-- Individual winner awards and payment state become public only after completion
-- and explicit admin publication.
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

-- Aggregate only published round scores. Rank is calculated across all approved
-- teams; teams without published scores are not shown as ranked yet.
create or replace view public.tournament_round_standings_public
with (security_barrier = true) as
select tournament_id, registration_id, team_name, total_points, total_kills,
       rounds_played,
       dense_rank() over (partition by tournament_id order by total_points desc, total_kills desc)::integer as rank
from (
  select rr.tournament_id, rr.registration_id, r.team_name,
         sum(rr.points)::integer as total_points,
         sum(rr.kills)::integer as total_kills,
         count(distinct rr.match_id)::integer as rounds_played
  from public.tournament_round_results rr
  join public.registrations r on r.id = rr.registration_id
  join public.tournaments t on t.id = rr.tournament_id
  where rr.published = true and t.status = 'completed' and r.status = 'approved'
  group by rr.tournament_id, rr.registration_id, r.team_name
) totals;
grant select on public.tournament_round_standings_public to anon, authenticated;

-- Set audit timestamps when an admin publishes an award or marks it paid.
create or replace function public.stamp_tournament_award() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  if new.published and (tg_op = 'INSERT' or not old.published) then new.published_at = now(); end if;
  if new.payment_status = 'paid' and (tg_op = 'INSERT' or old.payment_status <> 'paid') then new.paid_at = now(); end if;
  return new;
end $$;
drop trigger if exists trg_stamp_tournament_award on public.tournament_prize_awards;
create trigger trg_stamp_tournament_award before insert or update on public.tournament_prize_awards
for each row execute function public.stamp_tournament_award();
