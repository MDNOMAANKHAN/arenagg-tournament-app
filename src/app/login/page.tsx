import PlayerAuthForm from './PlayerAuthForm';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

export const metadata = {
  title: 'Player Login | ARENAGG',
  description: 'Sign in with Google or email, or explore ARENAGG as a guest.',
  robots: { index: false, follow: false },
};

type LoginSearchParams = Promise<{ next?: string }>;

function safeNextPath(value?: string) {
  return value?.startsWith('/') && !value.startsWith('//') ? value : '/player';
}

export default async function PlayerLoginPage({ searchParams }: { searchParams: LoginSearchParams }) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  const supabase = await supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const { data: profile } = await supabase.from('player_profiles').select('user_id').eq('user_id', user.id).maybeSingle();
    if (profile) redirect(next);
    const setupUrl = new URL('/player/setup', 'https://arenagg.invalid');
    setupUrl.searchParams.set('next', next);
    redirect(`${setupUrl.pathname}${setupUrl.search}`);
  }
  return (
    <main className="relative flex min-h-[75vh] w-full items-center justify-center overflow-hidden bg-[#050b18] px-4 py-12 text-white sm:px-6">
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/[0.09] blur-[120px]" />
      <div className="relative z-10 mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <p className="text-xs font-black uppercase tracking-[0.3em] text-cyan-300">Player Portal</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight">Your game. Your <span className="text-cyan-300">profile.</span></h1>
          <p className="mt-2 text-sm leading-6 text-slate-400">Sign in with Google or email to create or access your player account. You can also browse public tournaments as a guest.</p>
        </div>
        <PlayerAuthForm next={next} />
        <p className="mt-5 text-center text-xs text-slate-500">New players complete a short profile before accessing Player Space, squad creation or tournament registration.</p>
      </div>
    </main>
  );
}
