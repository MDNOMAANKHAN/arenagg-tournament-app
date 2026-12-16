import { redirect } from 'next/navigation';
import Link from 'next/link';
import { supabaseServer } from '@/lib/supabase/server';
import PlayerSquadForm from '@/components/PlayerSquadForm';

export const dynamic = 'force-dynamic';

export default async function NewPlayerSquadPage() {
  const supabase = await supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/player/login');

  const { data: gameProfiles } = await supabase
    .from('player_game_profiles')
    .select('game_id,game_username,game_uid,games(id,name,slug)')
    .eq('user_id', user.id);

  if (!gameProfiles?.length) redirect('/player/profile');

  return (
    <main className="wrap py-10 sm:py-14">
      <div className="mx-auto grid max-w-3xl gap-6">
        <Link href="/player/profile" className="text-sm font-semibold text-cyan-300 hover:text-white">← Back to player profile</Link>
        <header>
          <p className="text-xs font-black tracking-[0.2em] text-cyan-300">OPTIONAL SQUAD</p>
          <h1 className="mt-3 text-3xl font-black text-white sm:text-4xl">Create your squad</h1>
          <p className="mt-3 text-sm leading-7 text-muted">Add a squad name and your teammates’ in-game names and UIDs. You can skip this and create a squad later. Squad setup is separate from tournament registration.</p>
        </header>
        <PlayerSquadForm gameProfiles={gameProfiles as any} userId={user.id} />
      </div>
    </main>
  );
}
