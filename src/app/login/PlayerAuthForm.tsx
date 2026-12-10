'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabaseBrowser } from '@/lib/supabase/client';

type Mode = 'signin' | 'signup' | 'reset';

export default function PlayerAuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('signin');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setError('');
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '').trim().toLowerCase();
    const password = String(form.get('password') || '');

    try {
      const supabase = supabaseBrowser();
      if (mode === 'signup') {
        const { error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/player` },
        });
        if (authError) throw authError;
        setMessage('Account request received. Check your email to confirm your address before signing in.');
      } else if (mode === 'reset') {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/auth/update-password`,
        });
        if (authError) throw authError;
        setMessage('If an account exists for that email, a password-reset link will be sent.');
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        router.replace('/player');
        router.refresh();
      }
    } catch (cause) {
      const text = cause instanceof Error ? cause.message : '';
      if (/signups? (are )?disabled|signup is disabled/i.test(text)) {
        setError('Player registration is not enabled on the ARENAGG authentication project yet. Existing players can still sign in.');
      } else if (/invalid login credentials/i.test(text)) {
        setError('Email or password is incorrect.');
      } else if (/password should be at least|weak password/i.test(text)) {
        setError('Choose a stronger password that meets the account security requirements.');
      } else {
        setError(text || 'Something went wrong. Please try again.');
      }
    } finally {
      setBusy(false);
    }
  }

  const title = mode === 'signup' ? 'Create player account' : mode === 'reset' ? 'Reset password' : 'Welcome back, player';

  return (
    <section className="overflow-hidden rounded-2xl border border-cyan-300/20 bg-slate-950/90 p-6 shadow-[0_0_55px_rgba(6,182,212,0.12)] backdrop-blur-xl sm:p-8">
      <div className="mb-7 flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-cyan-300">ARENAGG account</p>
          <h2 className="mt-2 text-xl font-bold text-white">{title}</h2>
        </div>
        <div aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-300/25 bg-cyan-300/[0.08] text-lg font-black text-cyan-200">AG</div>
      </div>

      <form onSubmit={submit} className="space-y-5">
        <div>
          <label htmlFor="player-email" className="mb-2 block text-sm font-semibold text-slate-300">Email address</label>
          <input id="player-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className="w-full rounded-xl border border-white/10 bg-white/[0.045] px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15" />
        </div>
        {mode !== 'reset' && <div>
          <label htmlFor="player-password" className="mb-2 block text-sm font-semibold text-slate-300">Password</label>
          <div className="relative">
            <input id="player-password" name="password" type={showPassword ? 'text' : 'password'} required minLength={12} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} placeholder="At least 12 characters" className="w-full rounded-xl border border-white/10 bg-white/[0.045] px-4 py-3 pr-20 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/15" />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-3 text-xs font-bold text-cyan-300" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button>
          </div>
        </div>}
        {error && <p role="alert" className="rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-300">{error}</p>}
        {message && <p role="status" className="rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-sm leading-6 text-emerald-200">{message}</p>}
        <button type="submit" disabled={busy} className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3.5 text-sm font-black uppercase tracking-wider text-white shadow-lg shadow-cyan-500/15 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60">{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in'}</button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-sm">
        {mode === 'signin' ? <>
          <button type="button" onClick={() => { setMode('signup'); setError(''); setMessage(''); }} className="font-semibold text-cyan-300 hover:text-white">Create account</button>
          <button type="button" onClick={() => { setMode('reset'); setError(''); setMessage(''); }} className="text-slate-400 hover:text-white">Forgot password?</button>
        </> : <button type="button" onClick={() => { setMode('signin'); setError(''); setMessage(''); }} className="font-semibold text-cyan-300 hover:text-white">Back to sign in</button>}
      </div>
      <div className="mt-4 text-center text-xs text-slate-500"><Link href="/admin/login" className="hover:text-slate-300">Administrator sign-in</Link></div>
    </section>
  );
}
