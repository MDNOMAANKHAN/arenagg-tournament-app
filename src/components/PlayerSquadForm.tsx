'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

type GameProfile = {
  game_id: string;
  game_username: string;
  game_uid: string;
  games: { id: string; name: string; slug: string } | null;
};
type Teammate = { name: string; username: string; uid: string };

export default function PlayerSquadForm({ gameProfiles, userId }: { gameProfiles: GameProfile[]; userId: string }) {
  const router = useRouter();
  const [gameId, setGameId] = useState(gameProfiles[0]?.game_id ?? '');
  const selected = gameProfiles.find((profile) => profile.game_id === gameId);
  const [squadName, setSquadName] = useState('');
  const [teammates, setTeammates] = useState<Teammate[]>([{ name: '', username: '', uid: '' }]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function updateMember(index: number, key: keyof Teammate, value: string) {
    setTeammates((current) => current.map((member, i) => i === index ? { ...member, [key]: value } : member));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    if (!selected) { setError('Choose one of your saved game profiles.'); return; }
    const cleanMembers = teammates.map((member) => ({
      player_name: member.name.trim(),
      game_username: member.username.trim(),
      game_uid: member.uid.trim(),
    }));
    if (cleanMembers.some((member) => !member.player_name || !member.game_username || !member.game_uid)) {
      setError('Complete all teammate fields or remove the unused teammate row.');
      return;
    }
    const ids = [selected.game_uid, ...cleanMembers.map((member) => member.game_uid)].map((uid) => uid.toLowerCase());
    if (new Set(ids).size !== ids.length) { setError('Each squad member must have a different game UID.'); return; }

    setBusy(true);
    const supabase = supabaseBrowser();
    try {
      const { data: squad, error: squadError } = await supabase.from('player_squads').insert({
        owner_id: userId,
        game_id: gameId,
        squad_name: squadName.trim(),
      }).select('id').single();
      if (squadError) throw squadError;

      const members = [
        { player_name: 'You (Captain)', game_username: selected.game_username, game_uid: selected.game_uid },
        ...cleanMembers,
      ].map((member) => ({ ...member, squad_id: squad.id }));

      const { error: membersError } = await supabase.from('player_squad_members').insert(members);
      if (membersError) {
        await supabase.from('player_squads').delete().eq('id', squad.id);
        throw membersError;
      }
      router.push('/player/profile?squad=created');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create your squad. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="card grid gap-5 border border-cyan-400/20 p-5 sm:p-7">
      <label className="grid gap-2 text-sm font-bold text-slate-200" htmlFor="squad-game">Game
        <select id="squad-game" value={gameId} onChange={(event) => setGameId(event.currentTarget.value)} className="input w-full">
          {gameProfiles.map((profile) => <option key={profile.game_id} value={profile.game_id}>{profile.games?.name ?? 'Saved game'}</option>)}
        </select>
      </label>
      <label className="grid gap-2 text-sm font-bold text-slate-200" htmlFor="squad-name">Squad name
        <input id="squad-name" value={squadName} onChange={(event) => setSquadName(event.currentTarget.value)} required minLength={2} maxLength={40} placeholder="Enter your squad name" className="input w-full" />
      </label>
      <section className="grid gap-4">
        <div>
          <h2 className="font-bold text-white">Teammates</h2>
          <p className="mt-1 text-xs text-slate-500">Your saved player profile is added as captain automatically.</p>
        </div>
        {teammates.map((member, index) => (
          <div key={index} className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-cyan-200">Teammate {index + 1}</h3>
              {teammates.length > 1 && <button type="button" onClick={() => setTeammates((current) => current.filter((_, i) => i !== index))} className="text-xs text-rose-300">Remove</button>}
            </div>
            <input aria-label={`Teammate ${index + 1} name`} value={member.name} onChange={(event) => updateMember(index, 'name', event.currentTarget.value)} required minLength={2} maxLength={40} placeholder="Player name" className="input w-full" />
            <input aria-label={`Teammate ${index + 1} in-game name`} value={member.username} onChange={(event) => updateMember(index, 'username', event.currentTarget.value)} required minLength={2} maxLength={40} placeholder="In-game name" className="input w-full" />
            <input aria-label={`Teammate ${index + 1} game UID`} value={member.uid} onChange={(event) => updateMember(index, 'uid', event.currentTarget.value)} required minLength={3} maxLength={40} placeholder="Game UID" className="input w-full" />
          </div>
        ))}
        <button type="button" onClick={() => setTeammates((current) => current.length < 9 ? [...current, { name: '', username: '', uid: '' }] : current)} disabled={teammates.length >= 9} className="min-h-11 rounded-xl border border-dashed border-cyan-300/30 text-sm font-bold text-cyan-200 disabled:opacity-40">＋ Add teammate</button>
      </section>
      {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</p>}
      <button type="submit" disabled={busy || !selected} className="min-h-12 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 font-black text-white disabled:opacity-50">{busy ? 'Creating squad…' : 'Create squad'}</button>
    </form>
  );
}
