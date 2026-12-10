-- Player profiles are private by default; players explicitly opt in to public discovery.
alter table public.player_profiles alter column is_public set default false;
