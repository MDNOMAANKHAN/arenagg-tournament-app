'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

type Mode = 'signin' | 'signup' | 'reset';

export default function PlayerAuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('signin');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  async function signInWithGoogle() {
    setBusy(true); setMessage(''); setError('');
    try {
      const { error: authError } = await supabaseBrowser().auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          // Let Google reuse the active session where possible; forcing account selection
          // can make returning players feel like they have to authenticate twice.
        },
      });
      if (authError) throw authError;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Google sign-in is unavailable. Please try email sign-in.');
      setBusy(false);
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(''); setError('');
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '').trim().toLowerCase();
    const password = String(form.get('password') || '');
    try {
      const supabase = supabaseBrowser();
      if (mode === 'signup') {
        const { error: authError } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (authError) throw authError;
        setMessage('Account created. Check your email to confirm your address. You will then complete your player profile.');
      } else if (mode === 'reset') {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/auth/update-password`,
        });
        if (authError) throw authError;
        setMessage('If an account exists for that email, a password-reset link will be sent.');
      } else {
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        const { data: profile, error: profileError } = await supabase
          .from('player_profiles').select('user_id').eq('user_id', authData.user.id).maybeSingle();
        if (profileError) throw profileError;
        router.replace(profile ? '/' : '/player/setup');
        router.refresh();
      }
    } catch (cause) {
      const text = cause instanceof Error ? cause.message : '';
      if (/signups? (are )?disabled|signup is disabled/i.test(text)) setError('Player registration is not enabled on the ARENAGG authentication project yet. Existing players can still sign in.');
      else if (/invalid login credentials/i.test(text)) setError('Email or password is incorrect.');
      else if (/password should be at least|weak password/i.test(text)) setError('Choose a stronger password that meets the account security requirements.');
      else setError(text || 'Something went wrong. Please try again.');
    } finally { setBusy(false); }
  }

  const title = mode === 'signup' ? 'Create player account' : mode === 'reset' ? 'Reset password' : 'Welcome back, player';
  return (
    <section className="overflow-hidden rounded-2xl border border-cyan-300/20 bg-slate-950/90 p-6 shadow-[0_0_55px_rgba(6,182,212,0.12)] backdrop-blur-xl sm:p-8">
      <div className="mb-7 flex items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-300">ARENAGG account</p><h2 className="mt-2 text-xl font-bold text-white">{title}</h2></div><div aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-300/25 bg-cyan-300/[0.08] text-lg font-black text-cyan-200">AG</div></div>
      {mode !== 'reset' && <>
        <button type="button" onClick={signInWithGoogle} disabled={busy} className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-white px-5 py-3.5 text-sm font-bold text-slate-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60">
          <svg aria-hidden="true" viewBox="0 0 48 48" className="h-5 w-5"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.98 46.98 31.9 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>
          Continue with Google · Sign up or sign in
        </button>
        <p className="mt-2 text-center text-xs leading-5 text-slate-400">New players are registered automatically. Existing players are signed in automatically with the same Google button.</p>
        <div className="my-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500"><span className="h-px flex-1 bg-white/10" />or use email<span className="h-px flex-1 bg-white/10" /></div>
      </>}
      <form onSubmit={submit} className="space-y-5">
        <div><label htmlFor="player-email" className="mb-2 block text-sm font-semibold text-slate-300">Email address</label><input id="player-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className="w-full rounded-xl border border-white/10 bg-white/[0.045] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15" /></div>
        {mode !== 'reset' && <div><label htmlFor="player-password" className="mb-2 block text-sm font-semibold text-slate-300">Password</label><div className="relative"><input id="player-password" name="password" type={showPassword ? 'text' : 'password'} required minLength={12} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} placeholder="At least 12 characters" className="w-full rounded-xl border border-white/10 bg-white/[0.045] px-4 py-3 pr-20 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15" /><button type="button" onClick={() => setShowPassword(value => !value)} className="absolute inset-y-0 right-3 text-xs font-bold text-cyan-300" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button></div></div>}
        {error && <p role="alert" className="rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-300">{error}</p>}
        {message && <p role="status" className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-sm leading-6 text-emerald-200">{message}</p>}
        <button type="submit" disabled={busy} className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3.5 text-sm font-black uppercase tracking-wider text-white shadow-lg shadow-cyan-500/15 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60">{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in with email'}</button>
      </form>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-sm">
        {mode === 'signin' ? <><button type="button" onClick={() => { setMode('signup'); setError(''); setMessage(''); }} className="font-semibold text-cyan-300 hover:text-white">Create account</button><button type="button" onClick={() => { setMode('reset'); setError(''); setMessage(''); }} className="text-slate-400 hover:text-white">Forgot password?</button></> : <button type="button" onClick={() => { setMode('signin'); setError(''); setMessage(''); }} className="font-semibold text-cyan-300 hover:text-white">Back to sign in</button>}
      </div>
    </section>
  );
}
