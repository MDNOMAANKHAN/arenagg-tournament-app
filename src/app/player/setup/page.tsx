import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import ProfileEditor from '../ProfileEditor';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Create Player Profile | ARENAGG', robots: { index: false, follow: false } };

export default async function PlayerSetupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  const requestedNext = params.next;
  const safeNext = requestedNext?.startsWith('/') && !requestedNext.startsWith('//') && !requestedNext.startsWith('/player/setup') && !requestedNext.startsWith('/auth') ? requestedNext : null;
  const supabase = await supabaseServer();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect(`/login?next=${encodeURIComponent(safeNext || '/player')}`);
  const [{ data: profile, error: profileError }, { data: games, error: gamesError }] = await Promise.all([
    supabase.from('player_profiles').select('username,display_name,bio,region,avatar_url,is_public').eq('user_id', user.id).maybeSingle(),
    supabase.from('games').select('id,name').order('name')
  ]);
  if (profileError) throw new Error('Unable to load your player profile. Please refresh and try again.');
  if (profile) redirect(safeNext || '/player');
  if (gamesError || !games?.length) throw new Error('The game list is unavailable. Please try again later.');
  return <main className="mx-auto min-h-[75vh] w-full max-w-2xl px-4 py-12 text-white sm:px-8">
    <p className="text-xs font-black uppercase tracking-[.25em] text-cyan-300">ARENAGG · Player onboarding · Step 1 of 2</p>
    <h1 className="mt-3 text-3xl font-black sm:text-4xl">Set up your player profile</h1>
    <p className="mt-3 mb-8 text-sm leading-6 text-slate-400">Before entering Player Space, tell the community what to call you and which game you play. Add your in-game username and UID. A profile photo from your phone gallery is optional.</p>
    <div className="mb-5 flex items-center gap-2 text-xs font-bold text-slate-500"><span className="rounded-full bg-cyan-400/15 px-3 py-1 text-cyan-200">1 · Required player profile</span><span>→</span><span>2 · Optional squad</span></div>
    <ProfileEditor userId={user.id} profile={profile} games={games} completionRedirect={safeNext ? `/player/squad-setup?next=${encodeURIComponent(safeNext)}` : "/player/squad-setup"} />
  </main>;
}
