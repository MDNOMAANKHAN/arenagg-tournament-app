'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

type Game = { id: string; slug: string; name: string; default_team_size: number };
type ExistingGameProfile = { game_id: string; game_username: string; game_uid: string };

export default function PlayerProfileForm({
  games,
  initialDisplayName,
  initialGameProfiles,
  userId,
}: {
  games: Game[];
  initialDisplayName: string;
  initialGameProfiles: ExistingGameProfile[];
  userId: string;
}) {
  const router = useRouter();
  const [gameId, setGameId] = useState(initialGameProfiles[0]?.game_id ?? '');
  const existing = initialGameProfiles.find((item) => item.game_id === gameId);
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [gameUsername, setGameUsername] = useState(existing?.game_username ?? '');
  const [gameUid, setGameUid] = useState(existing?.game_uid ?? '');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  function chooseGame(value: string) {
    setGameId(value);
    const item = initialGameProfiles.find((profile) => profile.game_id === value);
    setGameUsername(item?.game_username ?? '');
    setGameUid(item?.game_uid ?? '');
  }

  function choosePhoto(file?: File) {
    setMessage('');
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setMessage('Choose a JPG, PNG or WEBP image up to 5 MB.');
      return;
    }
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    if (!gameId) { setMessage('Choose your game first.'); return; }
    setBusy(true);
    const supabase = supabaseBrowser();
    let avatarPath: string | null = null;

    try {
      const { data: current } = await supabase
        .from('player_profiles')
        .select('avatar_path')
        .eq('user_id', userId)
        .maybeSingle();
      avatarPath = current?.avatar_path ?? null;

      if (photo) {
        const extension = photo.type === 'image/png' ? 'png' : photo.type === 'image/webp' ? 'webp' : 'jpg';
        const path = `${userId}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from('player-avatars').upload(path, photo, {
          contentType: photo.type,
          upsert: false,
          cacheControl: '3600',
        });
        if (uploadError) throw uploadError;
        avatarPath = path;
      }

      const { error: profileError } = await supabase.from('player_profiles').upsert({
        user_id: userId,
        display_name: displayName.trim(),
        avatar_path: avatarPath,
        updated_at: new Date().toISOString(),
      });
      if (profileError) throw profileError;

      const { error: gameError } = await supabase.from('player_game_profiles').upsert({
        user_id: userId,
        game_id: gameId,
        game_username: gameUsername.trim(),
        game_uid: gameUid.trim(),
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,game_id' });
      if (gameError) throw gameError;

      setMessage('Your player profile has been saved.');
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save your profile. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="card grid gap-5 border border-cyan-400/20 p-5 sm:p-7">
      <section className="grid gap-3">
        <label className="text-sm font-bold text-slate-200" htmlFor="profile-game">1. Select your game</label>
        <select id="profile-game" value={gameId} onChange={(event) => chooseGame(event.currentTarget.value)} required className="input w-full">
          <option value="">Choose a game</option>
          {games.map((game) => <option key={game.id} value={game.id}>{game.name}</option>)}
        </select>
        <p className="text-xs text-slate-500">Your game-specific name and UID will be saved under this selection.</p>
      </section>

      <section className="grid gap-4">
        <label className="grid gap-2 text-sm font-bold text-slate-200" htmlFor="display-name">2. Display name
          <input id="display-name" value={displayName} onChange={(event) => setDisplayName(event.currentTarget.value)} required minLength={2} maxLength={40} placeholder="Name shown on your player profile" className="input w-full" />
        </label>
        <label className="grid gap-2 text-sm font-bold text-slate-200" htmlFor="game-username">In-game name
          <input id="game-username" value={gameUsername} onChange={(event) => setGameUsername(event.currentTarget.value)} required minLength={2} maxLength={40} placeholder="Your exact in-game name" className="input w-full" />
        </label>
        <label className="grid gap-2 text-sm font-bold text-slate-200" htmlFor="game-uid">Game UID
          <input id="game-uid" value={gameUid} onChange={(event) => setGameUid(event.currentTarget.value)} required minLength={3} maxLength={40} placeholder="Enter your game UID" className="input w-full" />
        </label>
      </section>

      <section className="grid gap-3">
        <label className="text-sm font-bold text-slate-200" htmlFor="player-photo">3. Profile photo</label>
        <div className="flex flex-wrap items-center gap-4">
          {photoPreview ? <img src={photoPreview} alt="Selected profile preview" className="h-20 w-20 rounded-2xl object-cover ring-2 ring-cyan-300/30" /> : <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-dashed border-white/20 bg-white/[0.04] text-2xl text-slate-500" aria-hidden="true">＋</div>}
          <div className="grid gap-1">
            <input id="player-photo" type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => choosePhoto(event.currentTarget.files?.[0])} className="block max-w-full text-sm text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-cyan-300/15 file:px-3 file:py-2 file:font-bold file:text-cyan-200" />
            <p className="text-xs text-slate-500">Choose from gallery · JPG, PNG or WEBP · Up to 5 MB</p>
          </div>
        </div>
      </section>

      {message && <p role="status" className="rounded-xl border border-cyan-300/20 bg-cyan-300/[0.06] p-3 text-sm text-cyan-100">{message}</p>}
      <button type="submit" disabled={busy || !gameId} className="min-h-12 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 font-black text-white disabled:opacity-50">{busy ? 'Saving profile…' : 'Save player profile'}</button>
    </form>
  );
}
