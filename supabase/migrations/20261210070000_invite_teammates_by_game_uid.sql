-- Allow captains to invite already-registered players by their game UID without exposing game account records.
create or replace function public.invite_team_member_by_game_uid(p_team_id uuid, p_game_uid text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_game_id uuid;
  v_user_id uuid;
  v_inserted integer;
begin
  if auth.uid() is null or char_length(trim(coalesce(p_game_uid,''))) < 3 then
    return false;
  end if;

  select game_id into v_game_id
  from public.teams
  where id = p_team_id and created_by = auth.uid();

  if v_game_id is null then
    return false;
  end if;

  select user_id into v_user_id
  from public.player_game_accounts
  where game_id = v_game_id and game_uid = trim(p_game_uid)
  limit 1;

  if v_user_id is null or v_user_id = auth.uid() then
    return false;
  end if;

  insert into public.team_members(team_id,user_id,role,status)
  values (p_team_id,v_user_id,'player','invited')
  on conflict (team_id,user_id) do nothing;

  get diagnostics v_inserted = row_count;
  return v_inserted = 1;
end;
$$;

revoke all on function public.invite_team_member_by_game_uid(uuid,text) from public, anon;
grant execute on function public.invite_team_member_by_game_uid(uuid,text) to authenticated;
