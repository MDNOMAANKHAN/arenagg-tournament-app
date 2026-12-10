-- ARENAGG platform evolution: organizer operations, player identity, teams,
-- verified achievements/news, seasonal standings, prize ledger and audit trail.
-- Additive only: preserves the existing guest-registration and payment workflow.

create table if not exists public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null check (char_length(display_name) between 2 and 40),
  bio text not null default '' check (char_length(bio) <= 280),
  avatar_url text,
  region text,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_game_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id uuid not null references public.games(id),
  game_handle text not null check (char_length(game_handle) between 2 and 60),
  verification_status text not null default 'unverified' check (verification_status in ('unverified','pending','verified','rejected')),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  unique(user_id, game_id)
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,32}$'),
  name text not null check (char_length(name) between 2 and 40),
  game_id uuid not null references public.games(id),
  description text not null default '' check (char_length(description) <= 280),
  logo_url text,
  is_public boolean not null default true,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.team_members (
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'player' check (role in ('captain','manager','player','substitute')),
  status text not null default 'active' check (status in ('invited','active','left','removed')),
  joined_at timestamptz not null default now(),
  primary key(team_id,user_id)
);

alter table public.registrations add column if not exists team_id uuid references public.teams(id) on delete set null;
alter table public.registration_members add column if not exists player_user_id uuid references auth.users(id) on delete set null;
do $ begin
  if not exists (select 1 from pg_constraint where conname='registrations_id_tournament_unique') then
    alter table public.registrations add constraint registrations_id_tournament_unique unique (id,tournament_id);
  end if;
  if not exists (select 1 from pg_constraint where conname='result_submissions_registration_tournament_fkey') then
    alter table public.result_submissions add constraint result_submissions_registration_tournament_fkey foreign key (registration_id,tournament_id) references public.registrations(id,tournament_id) on delete cascade;
  end if;
end $;

create table if not exists public.registration_claims (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  claimed_at timestamptz not null default now(),
  unique(registration_id,user_id)
);

create table if not exists public.seasons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,40}$'),
  name text not null check (char_length(name) between 3 and 80),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'upcoming' check (status in ('upcoming','active','completed','archived')),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.tournament_seasons (
  tournament_id uuid primary key references public.tournaments(id) on delete cascade,
  season_id uuid not null references public.seasons(id) on delete cascade
);

create table if not exists public.result_submissions (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  match_id uuid references public.matches(id) on delete set null,
  registration_id uuid not null references public.registrations(id) on delete cascade,
  placement integer check (placement is null or placement > 0),
  points integer not null default 0 check (points >= 0),
  kills integer not null default 0 check (kills >= 0),
  evidence_url text,
  notes text not null default '' check (char_length(notes) <= 500),
  status text not null default 'pending' check (status in ('pending','approved','rejected','disputed')),
  submitted_by uuid references auth.users(id),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

do $ begin
  if not exists (select 1 from pg_constraint where conname='registrations_id_tournament_unique') then
    alter table public.registrations add constraint registrations_id_tournament_unique unique (id,tournament_id);
  end if;
  if not exists (select 1 from pg_constraint where conname='result_submissions_registration_tournament_fkey') then
    alter table public.result_submissions add constraint result_submissions_registration_tournament_fkey foreign key (registration_id,tournament_id) references public.registrations(id,tournament_id) on delete cascade;
  end if;
end $;

create table if not exists public.tournament_disputes (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete cascade,
  registration_id uuid references public.registrations(id) on delete set null,
  result_submission_id uuid references public.result_submissions(id) on delete set null,
  opened_by uuid references auth.users(id),
  reason text not null check (char_length(reason) between 10 and 1000),
  status text not null default 'open' check (status in ('open','under_review','resolved','dismissed')),
  resolution text check (resolution is null or char_length(resolution) <= 1000),
  resolved_by uuid references auth.users(id),
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  team_id uuid references public.teams(id) on delete cascade,
  tournament_id uuid references public.tournaments(id) on delete set null,
  title text not null check (char_length(title) between 3 and 100),
  description text not null default '' check (char_length(description) <= 500),
  badge_key text not null default 'tournament',
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  verified_by uuid references auth.users(id),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  check (user_id is not null or team_id is not null)
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,100}$'),
  title text not null check (char_length(title) between 5 and 120),
  excerpt text not null default '' check (char_length(excerpt) <= 280),
  body text not null check (char_length(body) between 10 and 12000),
  category text not null default 'community' check (category in ('community','news','update','event')),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  source_url text,
  created_by uuid references auth.users(id),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.prize_distributions (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments(id) on delete restrict,
  registration_id uuid references public.registrations(id) on delete set null,
  recipient_user_id uuid references auth.users(id) on delete set null,
  recipient_team_id uuid references public.teams(id) on delete set null,
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null default 'INR' check (currency in ('INR','USD','GBP','EUR')),
  status text not null default 'planned' check (status in ('planned','approved','processing','paid','failed','cancelled')),
  payout_reference text,
  internal_note text not null default '' check (char_length(internal_note) <= 500),
  approved_by uuid references auth.users(id),
  paid_by uuid references auth.users(id),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  check (recipient_user_id is not null or recipient_team_id is not null or registration_id is not null)
);

create table if not exists public.platform_audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  summary text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.leaderboard_entries (
  season_id uuid not null references public.seasons(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  tournaments_played integer not null default 0 check (tournaments_played >= 0),
  wins integer not null default 0 check (wins >= 0),
  points integer not null default 0 check (points >= 0),
  kills integer not null default 0 check (kills >= 0),
  updated_at timestamptz not null default now(),
  primary key(season_id,team_id)
);

create index if not exists player_profiles_username_idx on public.player_profiles(username);
create index if not exists team_members_user_idx on public.team_members(user_id,status);
create index if not exists tournament_seasons_season_idx on public.tournament_seasons(season_id);
create index if not exists result_submissions_queue_idx on public.result_submissions(status,created_at desc);
create index if not exists tournament_disputes_queue_idx on public.tournament_disputes(status,created_at desc);
create index if not exists announcements_public_idx on public.announcements(status,published_at desc);
create index if not exists prize_distributions_status_idx on public.prize_distributions(status,created_at desc);
create index if not exists platform_audit_events_created_idx on public.platform_audit_events(created_at desc);

-- Keep aggregate standings derived from published official results only.
create or replace function public.refresh_team_season_standing(p_tournament_id uuid, p_registration_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  v_team uuid;
  v_season uuid;
begin
  select r.team_id, ts.season_id into v_team, v_season
  from public.registrations r
  join public.tournament_seasons ts on ts.tournament_id = r.tournament_id
  where r.id = p_registration_id and r.tournament_id = p_tournament_id;

  if v_team is null or v_season is null then return; end if;

  if not exists (
    select 1 from public.tournament_results tr
    join public.registrations r on r.id = tr.registration_id
    join public.tournament_seasons ts on ts.tournament_id = tr.tournament_id
    where r.team_id = v_team and ts.season_id = v_season
      and tr.published = true and r.status = 'approved'
  ) then
    delete from public.leaderboard_entries where season_id = v_season and team_id = v_team;
    return;
  end if;

  insert into public.leaderboard_entries(season_id,team_id,tournaments_played,wins,points,kills,updated_at)
  select v_season, v_team,
         count(*)::int,
         count(*) filter (where tr.placement = 1)::int,
         coalesce(sum(tr.points),0)::int,
         coalesce(sum(tr.kills),0)::int,
         now()
  from public.tournament_results tr
  join public.registrations r on r.id = tr.registration_id
  join public.tournament_seasons ts on ts.tournament_id = tr.tournament_id
  where r.team_id = v_team and ts.season_id = v_season
    and tr.published = true and r.status = 'approved'
  on conflict (season_id,team_id) do update set
    tournaments_played = excluded.tournaments_played,
    wins = excluded.wins,
    points = excluded.points,
    kills = excluded.kills,
    updated_at = now();
end;
$$;

create or replace function public.on_official_result_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  perform public.refresh_team_season_standing(new.tournament_id,new.registration_id);
  return new;
end;
$$;

drop trigger if exists trg_refresh_team_season_standing on public.tournament_results;
create trigger trg_refresh_team_season_standing
after insert or update of placement,points,kills,published on public.tournament_results
for each row
execute function public.on_official_result_change();
revoke all on function public.refresh_team_season_standing(uuid,uuid) from public,anon,authenticated;
revoke all on function public.on_official_result_change() from public,anon,authenticated;

-- All new exposed tables are RLS protected. Direct public access is deliberately
-- limited to explicitly public read models and self-owned player data.
do $$
declare t text;
begin
  foreach t in array array[
    'player_profiles','player_game_accounts','teams','team_members','registration_claims',
    'seasons','tournament_seasons','result_submissions','tournament_disputes',
    'achievements','announcements','prize_distributions','platform_audit_events',
    'leaderboard_entries'
  ] loop
    execute format('alter table public.%I enable row level security',t);
  end loop;
end $$;

revoke all on public.player_profiles,public.player_game_accounts,public.teams,public.team_members,
 public.registration_claims,public.seasons,public.tournament_seasons,public.result_submissions,
 public.tournament_disputes,public.achievements,public.announcements,public.prize_distributions,
 public.platform_audit_events,public.leaderboard_entries from anon,authenticated;

grant select on public.player_profiles to anon,authenticated;
grant insert,update on public.player_profiles to authenticated;
grant select,insert,update,delete on public.player_game_accounts to authenticated;
grant select on public.teams to anon,authenticated;
grant insert,update,delete on public.teams to authenticated;
grant select,insert,update,delete on public.team_members to authenticated;
grant select on public.team_members to anon;
-- Guest-registration claim records are created only by a future verified server-side claim flow.
grant select on public.seasons,public.tournament_seasons,public.leaderboard_entries to anon,authenticated;
grant insert,update,delete on public.seasons,public.tournament_seasons to authenticated;
grant select,insert,update on public.result_submissions,public.tournament_disputes to authenticated;
grant select on public.achievements,public.announcements to anon,authenticated;
grant select,insert,update on public.achievements,public.announcements to authenticated;
grant select,insert,update on public.prize_distributions to authenticated;
grant select on public.platform_audit_events to authenticated;

create policy player_profile_public_read on public.player_profiles for select to anon,authenticated using (is_public = true or user_id = (select auth.uid()));
create policy player_profile_self_insert on public.player_profiles for insert to authenticated with check (user_id = (select auth.uid()));
create policy player_profile_self_update on public.player_profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy player_game_accounts_owner on public.player_game_accounts for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy player_game_accounts_admin on public.player_game_accounts for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy teams_public_read on public.teams for select to anon,authenticated using (is_public = true or created_by = (select auth.uid()));
create policy teams_member_create on public.teams for insert to authenticated with check (created_by = (select auth.uid()));
create policy teams_creator_update on public.teams for update to authenticated using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));
create policy teams_admin_all on public.teams for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy team_members_public_roster on public.team_members for select to anon,authenticated using (status = 'active' and exists (select 1 from public.teams t where t.id = team_members.team_id and t.is_public = true));
create policy team_members_self_read on public.team_members for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy team_members_creator_add_captain on public.team_members for insert to authenticated with check (user_id = (select auth.uid()) and role = 'captain' and status = 'active' and exists (select 1 from public.teams t where t.id = team_members.team_id and t.created_by = (select auth.uid())));
create policy team_members_creator_invite on public.team_members for insert to authenticated with check (status = 'invited' and role in ('player','substitute') and exists (select 1 from public.teams t where t.id = team_members.team_id and t.created_by = (select auth.uid())));
create policy team_members_accept_invite on public.team_members for update to authenticated using (user_id = (select auth.uid()) and status = 'invited') with check (user_id = (select auth.uid()) and status in ('active','left') and role in ('player','substitute'));
create policy team_members_admin_manage on public.team_members for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy registration_claims_self_read on public.registration_claims for select to authenticated using (user_id = (select auth.uid()));
create policy seasons_public_read on public.seasons for select to anon,authenticated using (status <> 'archived');
create policy seasons_admin_manage on public.seasons for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy tournament_seasons_public_read on public.tournament_seasons for select to anon,authenticated using (true);
create policy tournament_seasons_admin_manage on public.tournament_seasons for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy result_submissions_admin_read on public.result_submissions for select to authenticated using (public.is_admin());
create policy result_submissions_admin_insert on public.result_submissions for insert to authenticated with check (public.is_admin());
create policy result_submissions_player_insert on public.result_submissions for insert to authenticated with check (submitted_by = (select auth.uid()) and exists (select 1 from public.registration_members rm where rm.registration_id = result_submissions.registration_id and rm.player_user_id = (select auth.uid())));
create policy result_submissions_admin_update on public.result_submissions for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy disputes_player_read on public.tournament_disputes for select to authenticated using (opened_by = (select auth.uid()) or public.is_admin());
create policy disputes_player_insert on public.tournament_disputes for insert to authenticated with check (opened_by = (select auth.uid()) and exists (select 1 from public.registration_members rm where rm.registration_id = tournament_disputes.registration_id and rm.player_user_id = (select auth.uid())));
create policy disputes_admin_update on public.tournament_disputes for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy achievements_public_verified on public.achievements for select to anon,authenticated using (status = 'verified' or public.is_admin() or user_id = (select auth.uid()));
create policy achievements_admin_manage on public.achievements for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy announcements_published_read on public.announcements for select to anon,authenticated using (status = 'published' or public.is_admin());
create policy announcements_admin_manage on public.announcements for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy prizes_finance_super_admin_read on public.prize_distributions for select to authenticated using (public.is_super_admin());
create policy prizes_finance_super_admin_write on public.prize_distributions for all to authenticated using (public.is_super_admin()) with check (public.is_super_admin());
create policy audit_admin_read on public.platform_audit_events for select to authenticated using (public.is_admin());
create policy leaderboard_public_read on public.leaderboard_entries for select to anon,authenticated using (true);
create policy leaderboard_admin_write on public.leaderboard_entries for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Public views expose only intentionally public fields; private game handles,
-- registration contacts, payment evidence, payout references and audit metadata stay private.
create or replace view public.player_profiles_public with (security_invoker = true) as
select user_id,username,display_name,bio,avatar_url,region,created_at
from public.player_profiles where is_public = true;
grant select on public.player_profiles_public to anon,authenticated;

create or replace view public.teams_public with (security_invoker = true) as
select id,slug,name,game_id,description,logo_url,created_at
from public.teams where is_public = true;
grant select on public.teams_public to anon,authenticated;

create or replace view public.announcements_public with (security_invoker = true) as
select id,slug,title,excerpt,body,category,source_url,published_at
from public.announcements where status = 'published';
grant select on public.announcements_public to anon,authenticated;

create or replace view public.leaderboards_public with (security_invoker = true) as
select le.season_id,s.name as season_name,t.id as team_id,t.slug as team_slug,t.name as team_name,
       g.name as game_name,le.tournaments_played,le.wins,le.points,le.kills,
       dense_rank() over (partition by le.season_id,g.id order by le.points desc,le.wins desc,le.kills desc) as rank
from public.leaderboard_entries le
join public.seasons s on s.id=le.season_id
join public.teams t on t.id=le.team_id and t.is_public=true
join public.games g on g.id=t.game_id;
grant select on public.leaderboards_public to anon,authenticated;

-- Append-only audit trail populated by database triggers; client roles cannot forge or edit events.
revoke insert,update,delete on public.platform_audit_events from anon,authenticated;
create schema if not exists private;
revoke all on schema private from public,anon,authenticated;
create or replace function private.capture_platform_audit()
returns trigger language plpgsql security definer set search_path = ''
as $audit$
declare v_id text; v_summary text; v_action text;
begin
  v_action := lower(tg_op);
  if tg_op = 'DELETE' then
    v_id := old.id::text;
    v_summary := tg_table_name || ' deleted';
  else
    v_id := new.id::text;
    v_summary := tg_table_name || ' ' || v_action;
  end if;
  insert into public.platform_audit_events(actor_id,action,entity_type,entity_id,summary)
  values (auth.uid(),v_action,tg_table_name,v_id,v_summary);
  if tg_op = 'DELETE' then return old; else return new; end if;
end;
$audit$;
revoke all on function private.capture_platform_audit() from public,anon,authenticated;
do $block$
declare t text;
begin
  foreach t in array array['teams','seasons','result_submissions','tournament_disputes','achievements','announcements','prize_distributions'] loop
    execute format('drop trigger if exists trg_audit_%I on public.%I',t,t);
    execute format('create trigger trg_audit_%I after insert or update or delete on public.%I for each row execute function private.capture_platform_audit()',t,t);
  end loop;
end $block$;
