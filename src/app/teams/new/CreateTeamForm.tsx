'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

export default function CreateTeamForm({ userId, games, initialGameId }: { userId: string; games: {id:string;name:string}[]; initialGameId?: string }) {
  const router=useRouter();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [createdUrl,setCreatedUrl]=useState('');
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setCreatedUrl('');
    const data=new FormData(event.currentTarget);
    const name=String(data.get('name')||'').trim();
    const game_id=String(data.get('game_id')||'');
    const description=String(data.get('description')||'').trim();
    const teammateUids=String(data.get('teammate_uids')||'').split(/[\n,;]+/).map(x=>x.trim()).filter(Boolean);
    const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,32);
    if(name.length<2||!game_id||slug.length<3){setError('Enter a squad name of at least 2 characters and choose a game.');setBusy(false);return;}
    if(teammateUids.length>9){setError('Add up to 9 teammate UIDs at a time.');setBusy(false);return;}
    const sb=supabaseBrowser();
    const {data:team,error:teamError}=await sb.from('teams').insert({name,slug,game_id,description,created_by:userId,is_public:true}).select('id,slug').single();
    if(teamError||!team){setError(teamError?.code==='23505'?'That squad URL is already taken. Try a slightly different name.':teamError?.message||'Could not create squad.');setBusy(false);return;}
    const {error:memberError}=await sb.from('team_members').insert({team_id:team.id,user_id:userId,role:'captain',status:'active'});
    if(memberError){setError('The squad was created, but captain membership could not be saved. Contact support with squad ID '+team.id+'.');setBusy(false);return;}
    let invited=0;
    let notFound=0;
    for (const uid of teammateUids) {
      const {data:ok,error:inviteError}=await sb.rpc('invite_team_member_by_game_uid',{p_team_id:team.id,p_game_uid:uid});
      if(!inviteError && ok) invited++; else notFound++;
    }
    if(notFound>0){
      setError('Squad created. '+invited+' teammate invitation(s) sent; '+notFound+' UID(s) could not be matched. Check that each teammate has an ARENAGG profile and has added this game UID.');
      setCreatedUrl('/teams/'+team.slug);
      setBusy(false);
      return;
    }
    router.push('/teams/'+team.slug+(invited?'?invitesSent='+invited:''));
    router.refresh();
  }
  return <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-white/10 bg-white/[.025] p-6">
    <label className="grid gap-2 text-sm font-semibold text-slate-300">Squad name<input name="name" required minLength={2} maxLength={40} placeholder="Your squad name" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300"/></label>
    <label className="grid gap-2 text-sm font-semibold text-slate-300">Game<select name="game_id" required defaultValue={initialGameId || ""} className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300"><option value="" disabled>Choose a game</option>{games.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
    <label className="grid gap-2 text-sm font-semibold text-slate-300">Teammate game UIDs <span className="font-normal text-slate-500">Optional · enter one UID per line or separate with commas</span><textarea name="teammate_uids" rows={4} placeholder="Enter your teammates’ in-game UIDs" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300"/></label>
    <p className="text-xs leading-5 text-slate-500">Teammates must already have an ARENAGG player profile and have linked the same game with that UID. They will receive an invitation; their UID is not published on your squad page.</p>
    <label className="grid gap-2 text-sm font-semibold text-slate-300">Squad description <span className="font-normal text-slate-500">Optional</span><textarea name="description" maxLength={280} rows={3} placeholder="What makes your squad special?" className="rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none focus:border-cyan-300"/></label>
    {error&&<p role="alert" className="text-sm text-rose-300">{error}</p>}
    {createdUrl&&<a href={createdUrl} className="text-sm font-bold text-cyan-300">Open your squad →</a>}
    <button disabled={busy} className="rounded-xl bg-cyan-500 px-5 py-3 font-black text-slate-950 disabled:opacity-50">{busy?'Creating squad…':'Create squad & send invites'}</button>
  </form>;
}
