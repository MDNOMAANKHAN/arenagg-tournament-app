import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import PlayerProfileForm from '@/components/PlayerProfileForm';

export const dynamic = 'force-dynamic';

export default async function PlayerProfilePage() {
  const supabase = await supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/player/login');

  const [{ data: games }, { data: profile }] = await Promise.all([
    supabase.from('games').select('id,slug,name,default_team_size').order('name'),
    supabase.from('player_profiles').select('display_name,avatar_path').eq('user_id', user.id).maybeSingle(),
  ]);

  const { data: gameProfiles } = await supabase
    .from('player_game_profiles')
    .select('game_id,game_username,game_uid')
    .eq('user_id', user.id);

  return (
    <main className="wrap py-10 sm:py-14">
      <div className="mx-auto grid max-w-3xl gap-6">
        <header>
          <p className="text-xs font-black tracking-[0.2em] text-cyan-300">PLAYER PROFILE</p>
          <h1 className="mt-3 text-3xl font-black text-white sm:text-4xl">Set up your player profile</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">Choose your game first, then add your in-game details and a profile photo from your device. This profile is optional and is not required for guest tournament registration.</p>
        </header>
        <PlayerProfileForm
          games={games ?? []}
          initialDisplayName={profile?.display_name ?? ''}
          initialGameProfiles={gameProfiles ?? []}
          userId={user.id}
        />
      </div>
    </main>
  );
}
