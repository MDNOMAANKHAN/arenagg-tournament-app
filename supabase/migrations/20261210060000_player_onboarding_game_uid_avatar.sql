-- Player onboarding requires a game-specific UID and supports direct profile-photo uploads.
alter table public.player_game_accounts
  add column if not exists game_uid text;

alter table public.player_game_accounts
  drop constraint if exists player_game_accounts_game_uid_length_check;
alter table public.player_game_accounts
  add constraint player_game_accounts_game_uid_length_check
  check (game_uid is null or char_length(game_uid) between 3 and 80);

create unique index if not exists player_game_accounts_game_uid_unique
  on public.player_game_accounts(game_id, game_uid)
  where game_uid is not null;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('player-avatars', 'player-avatars', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists player_avatars_public_read on storage.objects;
create policy player_avatars_public_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'player-avatars');

drop policy if exists player_avatars_owner_insert on storage.objects;
create policy player_avatars_owner_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'player-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists player_avatars_owner_update on storage.objects;
create policy player_avatars_owner_update on storage.objects
  for update to authenticated
  using (bucket_id = 'player-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'player-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists player_avatars_owner_delete on storage.objects;
create policy player_avatars_owner_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'player-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
