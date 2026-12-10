'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

type Profile = { username?: string; display_name?: string; bio?: string; region?: string; avatar_url?: string; is_public?: boolean } | null;
type Game = { id: string; name: string };

export default function ProfileEditor({ userId, profile, completionRedirect, games = [] }: { userId: string; profile: Profile; completionRedirect?: string; games?: Game[] }) {
  const router = useRouter();
  const onboarding = Boolean(completionRedirect);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(profile?.avatar_url || '');

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    const display_name = String(form.get('display_name') || '').trim();
    const usernameInput = String(form.get('username') || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
    const bio = String(form.get('bio') || '').trim();
    const region = String(form.get('region') || '').trim();
    const game_id = String(form.get('game_id') || '');
    const game_handle = String(form.get('game_handle') || '').trim();
    const game_uid = String(form.get('game_uid') || '').trim();
    const photo = form.get('photo') as File | null;

    if (display_name.length < 2 || display_name.length > 40) { setError('Display name must be 2–40 characters.'); setBusy(false); return; }
    if (!onboarding && !/^[a-z0-9_]{3,24}$/.test(usernameInput)) { setError('Player username must be 3–24 characters using letters, numbers or underscores.'); setBusy(false); return; }
    if (onboarding && (!game_id || game_handle.length < 2 || game_uid.length < 3)) { setError('Choose your game and enter your in-game name and UID.'); setBusy(false); return; }

    const sb = supabaseBrowser();
    let avatar_url = profile?.avatar_url || null;
    if (photo && photo.size > 0) {
      if (!photo.type.startsWith('image/')) { setError('Please choose an image from your gallery.'); setBusy(false); return; }
      if (photo.size > 5 * 1024 * 1024) { setError('Profile photo must be 5 MB or smaller.'); setBusy(false); return; }
      const extension = photo.name.split('.').pop()?.toLowerCase() || 'jpg';
      const path = userId + '/profile-' + Date.now() + '.' + extension;
      const { error: uploadError } = await sb.storage.from('player-avatars').upload(path, photo, { upsert: true, contentType: photo.type });
      if (uploadError) { setError('Photo upload failed: ' + uploadError.message); setBusy(false); return; }
      avatar_url = sb.storage.from('player-avatars').getPublicUrl(path).data.publicUrl;
    }

    let username = usernameInput;
    if (onboarding) {
      const base = display_name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 15) || 'player';
      username = (base + '_' + userId.replace(/-/g, '').slice(0, 7)).slice(0, 24);
    }
    if (onboarding) {
      const { error: gameError } = await sb.from('player_game_accounts').upsert({
        user_id: userId, game_id, game_handle, game_uid,
        verification_status: 'unverified', verified_at: null
      }, { onConflict: 'user_id,game_id' });
      if (gameError) { setError(gameError.code === '23505' ? 'This game UID is already linked to another player.' : 'Could not save your game details: ' + gameError.message); setBusy(false); return; }
    }

    const { error: saveError } = await sb.from('player_profiles').upsert({
      user_id: userId, username, display_name, bio, region, avatar_url,
      is_public: onboarding ? false : (form.get('is_public') === 'on'),
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });
    if (saveError) { setError(saveError.code === '23505' ? 'That player username is already taken.' : saveError.message); setBusy(false); return; }

    if (onboarding) {
      router.replace(completionRedirect || '/');
      router.refresh();
    } else {
      router.refresh();
    }
    setBusy(false);
  }

  return <form onSubmit={save} className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:grid-cols-2">
    {onboarding ? <>
      <div className="sm:col-span-2">
        <label className="grid gap-2 text-sm font-semibold text-slate-300">Display name
          <input name="display_name" required minLength={2} maxLength={40} defaultValue={profile?.display_name ?? ''} placeholder="How should other players know you?" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300" />
        </label>
      </div>
      <label className="grid gap-2 text-sm font-semibold text-slate-300 sm:col-span-2">Choose your main game
        <select name="game_id" required defaultValue="" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300">
          <option value="" disabled>Select Free Fire MAX, BGMI or Valorant</option>
          {games.map(game => <option key={game.id} value={game.id}>{game.name}</option>)}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-semibold text-slate-300">In-game username
        <input name="game_handle" required minLength={2} maxLength={60} placeholder="Your name inside the game" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300" />
      </label>
      <label className="grid gap-2 text-sm font-semibold text-slate-300">In-game UID
        <input name="game_uid" required minLength={3} maxLength={80} placeholder="Your player / account UID" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300" />
      </label>
    </> : <>
      <label className="grid gap-2 text-sm font-semibold text-slate-300">Player username<input name="username" required minLength={3} maxLength={24} defaultValue={profile?.username ?? ''} placeholder="nomaan_plays" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
      <label className="grid gap-2 text-sm font-semibold text-slate-300">Display name<input name="display_name" required minLength={2} maxLength={40} defaultValue={profile?.display_name ?? ''} placeholder="Your player name" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
    </>}
    <div className="sm:col-span-2">
      <label className="grid gap-2 text-sm font-semibold text-slate-300">Profile photo <span className="font-normal text-slate-500">Choose a photo from your phone gallery (optional, up to 5 MB)</span>
        <input name="photo" type="file" accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif" onChange={e => { const file=e.target.files?.[0]; if(file) setPreview(URL.createObjectURL(file)); }} className="block w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-cyan-400 file:px-3 file:py-2 file:font-bold file:text-slate-950" />
      </label>
      {preview && <img src={preview} alt="Profile photo preview" className="mt-3 h-20 w-20 rounded-full border border-cyan-300/30 object-cover" />}
    </div>
    {!onboarding && <>
      <label className="grid gap-2 text-sm font-semibold text-slate-300 sm:col-span-2">Bio<textarea name="bio" maxLength={280} defaultValue={profile?.bio ?? ''} rows={3} placeholder="Tell the community about your game…" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
      <label className="grid gap-2 text-sm font-semibold text-slate-300">Region<input name="region" maxLength={60} defaultValue={profile?.region ?? ''} placeholder="Your city or region" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300" /></label>
      <label className="flex items-center gap-3 text-sm text-slate-300 sm:col-span-2"><input type="checkbox" name="is_public" defaultChecked={profile?.is_public ?? false} className="h-4 w-4 accent-cyan-400" /> Make my player profile public</label>
    </>}
    {error && <p role="alert" className="text-sm text-rose-300 sm:col-span-2">{error}</p>}
    <button disabled={busy} className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-black text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50 sm:col-span-2">{busy ? 'Saving…' : onboarding ? 'Create player profile' : 'Save player profile'}</button>
  </form>;
}
