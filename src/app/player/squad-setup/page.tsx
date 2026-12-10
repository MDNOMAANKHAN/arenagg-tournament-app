import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Optional Squad Setup | ARENAGG', robots: { index: false, follow: false } };

export default async function SquadSetupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  const requestedNext = params.next;
  const safeNext = requestedNext?.startsWith('/') && !requestedNext.startsWith('//') && !requestedNext.startsWith('/player/') && !requestedNext.startsWith('/auth') ? requestedNext : '/';
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect('/login');
  const { data: profile } = await sb.from('player_profiles').select('user_id').eq('user_id', user.id).maybeSingle();
  if (!profile) redirect('/player/setup');
  const { data: gameAccount } = await sb.from('player_game_accounts').select('game_id').eq('user_id', user.id).limit(1).maybeSingle();
  return <main className="mx-auto flex min-h-[75vh] w-full max-w-2xl flex-col justify-center px-4 py-12 text-white sm:px-8">
    <p className="text-xs font-black uppercase tracking-[.25em] text-cyan-300">Step 2 · Optional</p>
    <h1 className="mt-3 text-3xl font-black sm:text-4xl">Want to create your squad?</h1>
    <p className="mt-3 text-sm leading-6 text-slate-400">Your player profile is ready. You can create a squad now, add teammates using their in-game UIDs, or skip this step and explore ARENAGG. You can create a squad later from Player Space.</p>
    <div className="mt-8 grid gap-3 sm:grid-cols-2">
      <Link href={gameAccount ? '/teams/new?game=' + gameAccount.game_id : '/teams/new'} className="rounded-xl bg-cyan-500 px-5 py-4 text-center text-sm font-black text-slate-950 hover:bg-cyan-300">Create my squad</Link>
      <Link href={safeNext} className="rounded-xl border border-white/15 px-5 py-4 text-center text-sm font-bold text-white hover:border-cyan-300/50">Skip for now · Continue</Link>
    </div>
    <p className="mt-5 text-xs text-slate-500">Squad creation is optional. You can still join tournaments as an individual where supported.</p>
  </main>;
}
