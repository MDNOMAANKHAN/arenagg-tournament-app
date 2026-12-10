-- Public read views must run with caller privileges, not view-owner privileges.
-- Expose only the exact registration/result columns used by the public views.
grant select (id,tournament_id,team_name,status) on public.registrations to anon;
grant select (tournament_id,registration_id,placement,points,kills,published) on public.tournament_results to anon;

drop policy if exists registrations_public_anon_read on public.registrations;
create policy registrations_public_anon_read on public.registrations for select to anon
using (exists (select 1 from public.tournaments t where t.id=registrations.tournament_id and t.status <> 'draft'));

drop policy if exists tournament_results_public_anon_read on public.tournament_results;
create policy tournament_results_public_anon_read on public.tournament_results for select to anon
using (
  published=true
  and exists (
    select 1 from public.registrations r
    join public.tournaments t on t.id=r.tournament_id
    where r.id=tournament_results.registration_id
      and r.status='approved'
      and t.status <> 'draft'
  )
);

create or replace view public.registration_teams_public
with (security_invoker=true, security_barrier=true) as
select r.tournament_id,r.team_name,r.status
from public.registrations r
where exists (select 1 from public.tournaments t where t.id=r.tournament_id and t.status <> 'draft');

create or replace view public.results_public
with (security_invoker=true, security_barrier=true) as
select tr.tournament_id,t.title,g.name as game_name,g.slug as game_slug,
       r.team_name,tr.placement,tr.points,tr.kills
from public.tournament_results tr
join public.tournaments t on t.id=tr.tournament_id
join public.games g on g.id=t.game_id
join public.registrations r on r.id=tr.registration_id
where tr.published=true and r.status='approved';

create or replace view public.tournament_public
with (security_invoker=true, security_barrier=true) as
select t.id,t.title,t.description,t.starts_at,t.team_size,t.max_teams,t.rules,t.status,
       g.slug as game_slug,g.name as game_name,
       (select count(*)::integer from public.registrations r
        where r.tournament_id=t.id and r.status <> 'rejected') as registered,
       t.entry_fee
from public.tournaments t
join public.games g on g.id=t.game_id
where t.status <> 'draft';

grant select on public.registration_teams_public,public.results_public,public.tournament_public to anon,authenticated;
