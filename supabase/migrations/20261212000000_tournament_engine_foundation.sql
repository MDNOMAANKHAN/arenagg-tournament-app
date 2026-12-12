-- ARENAGG tournament engine foundation. Additive and intentionally not auto-applied.
-- Private match credentials and evidence paths are not part of public read models.

alter table public.registration_members add column if not exists player_user_id uuid references auth.users(id) on delete set null;
create table if not exists public.registration_claims (
 id uuid primary key default gen_random_uuid(),
 registration_id uuid not null references public.registrations(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 claimed_at timestamptz not null default now(),
 unique(registration_id,user_id)
);
alter table public.registration_claims enable row level security;
revoke all on public.registration_claims from anon, authenticated;
grant select on public.registration_claims to authenticated;
drop policy if exists registration_claims_owner_read on public.registration_claims;
create policy registration_claims_owner_read on public.registration_claims for select to authenticated using(user_id=auth.uid());

alter table public.tournaments
 add column if not exists format text not null default 'battle_royale',
 add column if not exists rules_version integer not null default 1 check(rules_version>0),
 add column if not exists registration_closes_at timestamptz,
 add column if not exists waitlist_enabled boolean not null default false,
 add column if not exists check_in_opens_at timestamptz,
 add column if not exists check_in_closes_at timestamptz;
do $$ begin
 if not exists(select 1 from pg_constraint where conname='tournaments_format_check') then
  alter table public.tournaments add constraint tournaments_format_check check(format in('battle_royale','single_elimination','double_elimination','round_robin','swiss'));
 end if;
end $$;

alter table public.matches
 add column if not exists round_number integer not null default 1 check(round_number>0),
 add column if not exists bracket_side text not null default 'main' check(bracket_side in('main','winners','losers','grand_final')),
 add column if not exists match_index integer not null default 1 check(match_index>0),
 add column if not exists best_of integer not null default 1 check(best_of in(1,3,5)),
 add column if not exists participant_a_registration_id uuid references public.registrations(id) on delete set null,
 add column if not exists participant_b_registration_id uuid references public.registrations(id) on delete set null,
 add column if not exists winner_registration_id uuid references public.registrations(id) on delete set null,
 add column if not exists score_a integer check(score_a is null or score_a>=0),
 add column if not exists score_b integer check(score_b is null or score_b>=0),
 add column if not exists result_verified_at timestamptz,
 add column if not exists result_verified_by uuid references auth.users(id),
 add column if not exists next_match_id uuid references public.matches(id) on delete set null,
 add column if not exists next_slot text check(next_slot is null or next_slot in('A','B'));
-- Backfill deterministic match indexes before adding uniqueness; legacy matches
-- may predate bracket metadata and therefore share the default index value.
with ranked as (
 select id, row_number() over (
   partition by tournament_id, round_number, bracket_side
   order by match_no, id
 ) as generated_index
 from public.matches
)
update public.matches m
set match_index = ranked.generated_index
from ranked
where ranked.id = m.id;

create unique index if not exists matches_tournament_round_bracket_index_uidx on public.matches(tournament_id,round_number,bracket_side,match_index);
create index if not exists matches_participant_a_idx on public.matches(participant_a_registration_id);
create index if not exists matches_participant_b_idx on public.matches(participant_b_registration_id);

create table if not exists public.match_room_credentials(
 match_id uuid primary key references public.matches(id) on delete cascade,
 room_code text, room_password text,
 instructions text not null default '' check(char_length(instructions)<=1000),
 updated_by uuid references auth.users(id), updated_at timestamptz not null default now()
);
alter table public.match_room_credentials enable row level security;
revoke all on public.match_room_credentials from anon,authenticated;
grant select,insert,update,delete on public.match_room_credentials to authenticated;
create policy match_room_admin_all on public.match_room_credentials for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy match_room_participant_read on public.match_room_credentials for select to authenticated using(
 exists(select 1 from public.matches m join public.registrations r on r.id in(m.participant_a_registration_id,m.participant_b_registration_id)
 join public.registration_members rm on rm.registration_id=r.id where m.id=match_room_credentials.match_id and rm.player_user_id=auth.uid() and rm.active and r.status='approved')
);

create table if not exists public.match_reports(
 id uuid primary key default gen_random_uuid(),
 match_id uuid not null references public.matches(id) on delete cascade,
 registration_id uuid not null references public.registrations(id) on delete cascade,
 reported_winner_registration_id uuid references public.registrations(id) on delete set null,
 score_for integer check(score_for is null or score_for>=0),
 score_against integer check(score_against is null or score_against>=0),
 evidence_object_path text,
 notes text not null default '' check(char_length(notes)<=1000),
 status text not null default 'pending' check(status in('pending','accepted','rejected','disputed')),
 submitted_by uuid not null references auth.users(id),
 reviewed_by uuid references auth.users(id), reviewed_at timestamptz,
 created_at timestamptz not null default now()
);
alter table public.match_reports enable row level security;
revoke all on public.match_reports from anon,authenticated;
grant select,insert,update on public.match_reports to authenticated;
create policy match_reports_admin_all on public.match_reports for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy match_reports_participant_read on public.match_reports for select to authenticated using(
 exists(select 1 from public.registration_members rm where rm.registration_id=match_reports.registration_id and rm.player_user_id=auth.uid() and rm.active)
);
create policy match_reports_participant_submit on public.match_reports for insert to authenticated with check(
 submitted_by=auth.uid() and status='pending' and reviewed_by is null and reviewed_at is null
 and exists(select 1 from public.registration_members rm where rm.registration_id=match_reports.registration_id and rm.player_user_id=auth.uid() and rm.active)
 and exists(select 1 from public.matches m where m.id=match_reports.match_id and match_reports.registration_id in(m.participant_a_registration_id,m.participant_b_registration_id) and m.status in('scheduled','live'))
);

create table if not exists public.match_disputes(
 id uuid primary key default gen_random_uuid(),
 match_id uuid not null references public.matches(id) on delete cascade,
 report_id uuid references public.match_reports(id) on delete set null,
 opened_by uuid not null references auth.users(id),
 reason text not null check(char_length(reason) between 10 and 1500),
 evidence_object_path text,
 status text not null default 'open' check(status in('open','reviewing','resolved','dismissed')),
 resolution text check(resolution is null or char_length(resolution)<=1500),
 resolved_by uuid references auth.users(id), resolved_at timestamptz,
 created_at timestamptz not null default now()
);
alter table public.match_disputes enable row level security;
revoke all on public.match_disputes from anon,authenticated;
grant select,insert,update on public.match_disputes to authenticated;
create policy match_disputes_admin_all on public.match_disputes for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy match_disputes_participant_read on public.match_disputes for select to authenticated using(
 exists(select 1 from public.matches m join public.registrations r on r.id in(m.participant_a_registration_id,m.participant_b_registration_id)
 join public.registration_members rm on rm.registration_id=r.id where m.id=match_disputes.match_id and rm.player_user_id=auth.uid() and rm.active)
);
create policy match_disputes_participant_open on public.match_disputes for insert to authenticated with check(
 opened_by=auth.uid() and status='open' and resolved_by is null and resolved_at is null
 and exists(select 1 from public.matches m join public.registrations r on r.id in(m.participant_a_registration_id,m.participant_b_registration_id)
 join public.registration_members rm on rm.registration_id=r.id where m.id=match_disputes.match_id and rm.player_user_id=auth.uid() and rm.active and m.status in('live','completed'))
);

create table if not exists public.tournament_waitlist(
 id uuid primary key default gen_random_uuid(),
 tournament_id uuid not null references public.tournaments(id) on delete cascade,
 registration_id uuid not null references public.registrations(id) on delete cascade,
 position integer not null check(position>0),
 status text not null default 'waiting' check(status in('waiting','offered','accepted','expired','removed')),
 created_at timestamptz not null default now(),
 unique(tournament_id,registration_id), unique(tournament_id,position)
);
alter table public.tournament_waitlist enable row level security;
revoke all on public.tournament_waitlist from anon,authenticated;
grant select,insert,update,delete on public.tournament_waitlist to authenticated;
create policy waitlist_admin_all on public.tournament_waitlist for all to authenticated using(public.is_admin()) with check(public.is_admin());
create policy waitlist_owner_read on public.tournament_waitlist for select to authenticated using(
 exists(select 1 from public.registration_claims rc where rc.registration_id=tournament_waitlist.registration_id and rc.user_id=auth.uid())
);
create policy waitlist_owner_join on public.tournament_waitlist for insert to authenticated with check(
 status='waiting' and exists(select 1 from public.registration_claims rc where rc.registration_id=tournament_waitlist.registration_id and rc.user_id=auth.uid())
);

create index if not exists match_reports_match_status_idx on public.match_reports(match_id,status,created_at desc);
create index if not exists match_disputes_status_idx on public.match_disputes(status,created_at desc);
create index if not exists tournament_waitlist_position_idx on public.tournament_waitlist(tournament_id,position) where status='waiting';

-- Evidence belongs in a private Storage bucket. Store object paths only; issue
-- short-lived signed URLs after checking that the requester is a participant or admin.
