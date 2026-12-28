# Optional player accounts

Tournament registration remains available to guests. The player account flow is optional and is separate from tournament registration.

## Supabase setup

1. Apply `supabase/migrations/20261210000000_optional_player_profiles.sql` to the existing Supabase project.
2. In Supabase Dashboard → Authentication → Providers, enable Google and configure the Google OAuth client credentials.
3. In Authentication → URL Configuration, add the production callback URL:
   `https://arenagg.live/auth/callback`
   Also add the matching local development callback URL if testing locally.
4. Confirm the production site URL and allowed redirect URLs include `https://arenagg.live`.

The migration creates player profile, per-game identity, squad and squad-member tables with row-level security. It also creates a public-read avatar bucket with authenticated uploads restricted to each user's own folder. The browser never accepts an avatar URL; players select an image file from their device.

## Player experience

- Players can continue through tournament registration as guests without signing in.
- Google sign-in is optional and leads to player profile setup.
- Profile setup asks for a game first, then display name, in-game name, game UID and an optional photo upload.
- Squad creation is a separate optional page. The player's saved game identity is added as captain, and teammate names, in-game names and UIDs are entered separately.
- Tournament registration continues to use the game and roster size configured on that tournament. It does not allow changing the event's game.
