'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

type Profile = { username?: string; display_name?: string; bio?: string; region?: string; avatar_url?: string; is_public?: boolean } | null;

export default function ProfileEditor({ userId, profile, completionRedirect }: { userId: string; profile: Profile; completionRedirect?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setSaved(false);
    const form = new FormData(event.currentTarget);
    const username = String(form.get('username') || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
    const display_name = String(form.get('display_name') || '').trim();
    const bio = String(form.get('bio') || '').trim();
    const region = String(form.get('region') || '').trim();
    const avatar_url = String(form.get('avatar_url') || '').trim() || null;
    const is_public = form.get('is_public') === 'on';
    if (!/^[a-z0-9_]{3,24}$/.test(username)) { setError('Username must be 3–24 characters using letters, numbers or underscores.'); setBusy(false); return; }
    if (display_name.length < 2 || display_name.length > 40) { setError('Display name must be 2–40 characters.'); setBusy(false); return; }
    if (completionRedirect && region.length < 2) { setError('Please enter your region to complete your player profile.'); setBusy(false); return; }
    if (avatar_url && !/^https:\/\//i.test(avatar_url)) { setError('Avatar URL must use HTTPS.'); setBusy(false); return; }
    const { error: saveError } = await supabaseBrowser().from('player_profiles').upsert({ user_id: userId, username, display_name, bio, region, avatar_url, is_public, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    if (saveError) setError(saveError.code === '23505' ? 'That username is already taken.' : saveError.message);
    else {
      setSaved(true);
      if (completionRedirect) { router.replace(completionRedirect); router.refresh(); }
      else router.refresh();
    }
    setBusy(false);
  }

  return <form onSubmit={save} className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:grid-cols-2">
    <label className="grid gap-2 text-sm font-semibold text-slate-300">Player username<input name="username" required minLength={3} maxLength={24} defaultValue={profile?.username ?? ''} placeholder="nomaan_plays" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
    <label className="grid gap-2 text-sm font-semibold text-slate-300">Display name<input name="display_name" required minLength={2} maxLength={40} defaultValue={profile?.display_name ?? ''} placeholder="Your player name" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
    <label className="grid gap-2 text-sm font-semibold text-slate-300 sm:col-span-2">Bio<textarea name="bio" maxLength={280} defaultValue={profile?.bio ?? ''} rows={3} placeholder="Tell the community about your game…" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
    <label className="grid gap-2 text-sm font-semibold text-slate-300">Region<input name="region" maxLength={60} defaultValue={profile?.region ?? ''} placeholder="Hyderabad, India" required={Boolean(completionRedirect)} className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
    <label className="grid gap-2 text-sm font-semibold text-slate-300">Avatar image URL<input name="avatar_url" type="url" defaultValue={profile?.avatar_url ?? ''} placeholder="https://…" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
    <label className="flex items-center gap-3 text-sm text-slate-300 sm:col-span-2"><input type="checkbox" name="is_public" defaultChecked={profile?.is_public ?? false} className="h-4 w-4 accent-cyan-400" /> Make my player profile public</label>
    {error && <p role="alert" className="text-sm text-rose-300 sm:col-span-2">{error}</p>}
    {saved && <p role="status" className="text-sm text-emerald-300 sm:col-span-2">Profile saved successfully.</p>}
    <button disabled={busy} className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50 sm:col-span-2">{busy ? 'Saving…' : completionRedirect ? 'Complete profile & continue' : 'Save player profile'}</button>
  </form>;
}
