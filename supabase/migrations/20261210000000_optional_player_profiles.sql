-- Optional player accounts. Guest tournament registration remains unchanged.
create table if not exists public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 40),
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_game_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  game_username text not null check (char_length(game_username) between 2 and 40),
  game_uid text not null check (char_length(game_uid) between 3 and 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, game_id),
 );
create unique index if not exists player_game_profiles_game_uid_unique on public.player_game_profiles(game_id, lower(game_uid));

create table if not exists public.player_squads (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  squad_name text not null check (char_length(squad_name) between 2 and 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_squad_members (
  id uuid primary key default gen_random_uuid(),
  squad_id uuid not null references public.player_squads(id) on delete cascade,
  player_name text not null check (char_length(player_name) between 2 and 40),
  game_username text not null check (char_length(game_username) between 2 and 40),
  game_uid text not null check (char_length(game_uid) between 3 and 40),
  created_at timestamptz not null default now()
);
create unique index if not exists player_squad_members_uid_unique on public.player_squad_members(squad_id, lower(game_uid));

create index if not exists player_game_profiles_user_idx on public.player_game_profiles(user_id);
create index if not exists player_squads_owner_idx on public.player_squads(owner_id);
create index if not exists player_squad_members_squad_idx on public.player_squad_members(squad_id);

alter table public.player_profiles enable row level security;
alter table public.player_game_profiles enable row level security;
alter table public.player_squads enable row level security;
alter table public.player_squad_members enable row level security;

create policy player_profiles_select_own on public.player_profiles
  for select to authenticated using (user_id = auth.uid());
create policy player_profiles_insert_own on public.player_profiles
  for insert to authenticated with check (user_id = auth.uid());
create policy player_profiles_update_own on public.player_profiles
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy player_game_profiles_select_own on public.player_game_profiles
  for select to authenticated using (user_id = auth.uid());
create policy player_game_profiles_insert_own on public.player_game_profiles
  for insert to authenticated with check (user_id = auth.uid());
create policy player_game_profiles_update_own on public.player_game_profiles
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy player_game_profiles_delete_own on public.player_game_profiles
  for delete to authenticated using (user_id = auth.uid());

create policy player_squads_select_own on public.player_squads
  for select to authenticated using (owner_id = auth.uid());
create policy player_squads_insert_own on public.player_squads
  for insert to authenticated with check (owner_id = auth.uid());
create policy player_squads_update_own on public.player_squads
  for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy player_squads_delete_own on public.player_squads
  for delete to authenticated using (owner_id = auth.uid());

create policy player_squad_members_select_own on public.player_squad_members
  for select to authenticated using (
    exists (select 1 from public.player_squads s where s.id = squad_id and s.owner_id = auth.uid())
  );
create policy player_squad_members_insert_own on public.player_squad_members
  for insert to authenticated with check (
    exists (select 1 from public.player_squads s where s.id = squad_id and s.owner_id = auth.uid())
  );
create policy player_squad_members_update_own on public.player_squad_members
  for update to authenticated using (
    exists (select 1 from public.player_squads s where s.id = squad_id and s.owner_id = auth.uid())
  ) with check (
    exists (select 1 from public.player_squads s where s.id = squad_id and s.owner_id = auth.uid())
  );
create policy player_squad_members_delete_own on public.player_squad_members
  for delete to authenticated using (
    exists (select 1 from public.player_squads s where s.id = squad_id and s.owner_id = auth.uid())
  );

-- Public read access is limited to avatar objects; each user can write only to their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('player-avatars', 'player-avatars', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy player_avatars_public_read on storage.objects
  for select using (bucket_id = 'player-avatars');
create policy player_avatars_insert_own on storage.objects
  for insert to authenticated with check (
    bucket_id = 'player-avatars' and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy player_avatars_update_own on storage.objects
  for update to authenticated using (
    bucket_id = 'player-avatars' and (storage.foldername(name))[1] = auth.uid()::text
  ) with check (
    bucket_id = 'player-avatars' and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy player_avatars_delete_own on storage.objects
  for delete to authenticated using (
    bucket_id = 'player-avatars' and (storage.foldername(name))[1] = auth.uid()::text
  );
