'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

export default function PlayerLoginPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const params = useSearchParams();

  async function signIn() {
    setBusy(true);
    setError('');
    const supabase = supabaseBrowser();
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/player/profile`,
      },
    });
    if (authError) {
      setError('Google sign-in is temporarily unavailable. You can still register for tournaments as a guest.');
      setBusy(false);
    }
  }

  return (
    <main className="wrap py-12">
      <section className="card mx-auto grid w-full max-w-lg gap-5 border border-cyan-400/20 p-6 sm:p-8">
        <div>
          <p className="text-xs font-black tracking-[0.2em] text-cyan-300">OPTIONAL PLAYER ACCOUNT</p>
          <h1 className="mt-3 text-3xl font-black text-white">Sign in to ARENAGG</h1>
          <p className="mt-3 text-sm leading-6 text-muted">Create a player profile, save your game IDs and manage an optional squad. An account is not required to enter a tournament.</p>
        </div>
        {params.get('error') === 'auth_callback' && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-200">Sign-in could not be completed. Please try again.</p>}
        {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</p>}
        <button type="button" onClick={signIn} disabled={busy} className="flex min-h-12 items-center justify-center gap-3 rounded-xl bg-white px-4 font-bold text-slate-900 transition hover:bg-slate-200 disabled:opacity-60">
          <span aria-hidden="true" className="text-lg font-black">G</span>
          {busy ? 'Connecting to Google…' : 'Continue with Google'}
        </button>
        <div className="rounded-xl border border-cyan-300/15 bg-cyan-300/[0.04] p-4 text-sm leading-6 text-slate-300">
          <b className="text-white">Just want to join a tournament?</b>
          <p className="mt-1">No login needed. Open the tournament and choose registration to continue as a guest.</p>
          <Link href="/tournaments" className="mt-3 inline-flex font-bold text-cyan-300 underline underline-offset-4">Browse tournaments</Link>
        </div>
        <Link href="/" className="text-center text-sm text-slate-400 hover:text-white">Back to ARENAGG</Link>
      </section>
    </main>
  );
}
