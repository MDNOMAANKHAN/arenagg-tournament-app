'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

export default function PlayerAuthForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function signInWithGoogle() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const { error: authError } = await supabaseBrowser().auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      });
      if (authError) throw authError;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Google login is unavailable. Please try again.');
      setBusy(false);
    }
  }

  function continueAsGuest() {
    router.replace('/');
    router.refresh();
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-cyan-300/20 bg-slate-950/90 p-6 shadow-[0_0_55px_rgba(6,182,212,0.12)] backdrop-blur-xl sm:p-8">
      <div className="mb-7 text-center">
        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-300">ARENAGG account</p>
        <h2 className="mt-2 text-xl font-bold text-white">Play as you are</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">Sign in once with Google to create your player account. Just exploring? Continue as a guest.</p>
      </div>
      <button type="button" onClick={signInWithGoogle} disabled={busy} className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-white px-5 py-3.5 text-sm font-bold text-slate-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60">
        <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.98 46.98 31.9 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>
        {busy ? 'Connecting to Google…' : 'Continue with Google'}
      </button>
      <p className="mt-3 text-center text-xs leading-5 text-slate-400">One Google login works for both new and returning players. No separate sign-up step.</p>
      {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-300">{error}</p>}
      <div className="my-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500"><span className="h-px flex-1 bg-white/10" />or<span className="h-px flex-1 bg-white/10" /></div>
      <button type="button" onClick={continueAsGuest} disabled={busy} className="w-full rounded-xl border border-cyan-300/30 bg-cyan-300/[0.06] px-5 py-3.5 text-sm font-black text-cyan-200 transition hover:border-cyan-200 hover:bg-cyan-300/10 disabled:opacity-60">
        Continue as guest
      </button>
      <p className="mt-3 text-center text-xs leading-5 text-slate-500">Guests can explore public pages. Register with Google when you want to create a player profile, join a squad, or use player features.</p>
    </section>
  );
}
