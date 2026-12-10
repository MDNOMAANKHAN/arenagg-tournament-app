'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

export default function UpdatePasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (password !== confirm) return setError('Passwords do not match.');
    setBusy(true);
    try {
      const { error: authError } = await supabaseBrowser().auth.updateUser({ password });
      if (authError) throw authError;
      setDone(true);
      window.setTimeout(() => { router.replace('/player'); router.refresh(); }, 900);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to update password.');
    } finally {
      setBusy(false);
    }
  }

  return <form onSubmit={submit} className="space-y-5 rounded-2xl border border-cyan-300/20 bg-slate-950/90 p-6 sm:p-8">
    <div><label htmlFor="new-password" className="mb-2 block text-sm font-semibold text-slate-300">New password</label><input id="new-password" type="password" minLength={12} required autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/[0.045] px-4 py-3 text-white outline-none focus:border-cyan-300" /></div>
    <div><label htmlFor="confirm-password" className="mb-2 block text-sm font-semibold text-slate-300">Confirm password</label><input id="confirm-password" type="password" minLength={12} required autoComplete="new-password" value={confirm} onChange={e => setConfirm(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/[0.045] px-4 py-3 text-white outline-none focus:border-cyan-300" /></div>
    {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
    {done && <p role="status" className="text-sm text-emerald-300">Password updated. Redirecting to your player space…</p>}
    <button disabled={busy || done} className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-3.5 text-sm font-black uppercase tracking-wider text-white disabled:opacity-60">{busy ? 'Updating…' : 'Update password'}</button>
  </form>;
}
