'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

export default function CreateTeamForm({ userId, games }: { userId: string; games: {id:string;name:string}[] }) {
  const router=useRouter(); const [busy,setBusy]=useState(false); const [error,setError]=useState('');
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    const data=new FormData(event.currentTarget);
    const name=String(data.get('name')||'').trim();
    const game_id=String(data.get('game_id')||'');
    const description=String(data.get('description')||'').trim();
    const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,32);
    if(name.length<2||!game_id||slug.length<3){setError('Enter a team name of at least 2 characters and choose a game.');setBusy(false);return;}
    const sb=supabaseBrowser();
    const {data:team,error:teamError}=await sb.from('teams').insert({name,slug,game_id,description,created_by:userId,is_public:true}).select('id,slug').single();
    if(teamError||!team){setError(teamError?.code==='23505'?'That team URL is already taken. Try a slightly different name.':teamError?.message||'Could not create team.');setBusy(false);return;}
    const {error:memberError}=await sb.from('team_members').insert({team_id:team.id,user_id:userId,role:'captain',status:'active'});
    if(memberError){setError('The team was created, but captain membership could not be saved. Contact support with team ID '+team.id+'.');setBusy(false);return;}
    router.push('/teams/'+team.slug); router.refresh();
  }
  return <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-white/10 bg-white/[.025] p-6">
    <label className="grid gap-2 text-sm font-semibold text-slate-300">Team name<input name="name" required minLength={2} maxLength={40} placeholder="Your squad name" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300"/></label>
    <label className="grid gap-2 text-sm font-semibold text-slate-300">Game<select name="game_id" required defaultValue="" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300"><option value="" disabled>Choose a game</option>{games.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
    <label className="grid gap-2 text-sm font-semibold text-slate-300">Description<textarea name="description" maxLength={280} rows={3} placeholder="What makes your team special?" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300"/></label>
    {error&&<p role="alert" className="text-sm text-rose-300">{error}</p>}
    <button disabled={busy} className="rounded-xl bg-cyan-500 px-5 py-3 font-black text-slate-950 disabled:opacity-50">{busy?'Creating team…':'Create team'}</button>
  </form>;
}