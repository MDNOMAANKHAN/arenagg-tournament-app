import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Player Space | ARENAGG', robots: { index: false, follow: false } };

export default async function PlayerPage() {
  const supabase = await supabaseServer();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect('/login');

  return (
    <main className="mx-auto min-h-[70vh] w-full max-w-5xl px-4 py-12 text-white sm:px-8">
      <div className="rounded-3xl border border-cyan-300/15 bg-slate-950/70 p-6 shadow-[0_0_50px_rgba(6,182,212,0.08)] sm:p-10">
        <p className="text-xs font-black uppercase tracking-[0.25em] text-cyan-300">Player portal</p>
        <h1 className="mt-3 text-3xl font-black">You’re signed in.</h1>
        <p className="mt-3 text-sm text-slate-400">Signed in as <span className="text-slate-200">{user.email}</span></p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link href="/tournaments" className="rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.06] p-5 transition hover:border-cyan-200/50">
            <span className="text-lg font-bold">Explore tournaments</span>
            <p className="mt-2 text-sm text-slate-400">Find your next competition. Guest registration remains available.</p>
          </Link>
          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
            <span className="text-lg font-bold">Player profile</span>
            <p className="mt-2 text-sm text-slate-400">Profile details, teams and achievements will be added in the next player-platform stage.</p>
          </div>
        </div>
        <form action="/auth/signout" method="post" className="mt-8">
          <button className="rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-slate-300 transition hover:border-cyan-300/40 hover:text-white">Sign out</button>
        </form>
      </div>
    </main>
  );
}
