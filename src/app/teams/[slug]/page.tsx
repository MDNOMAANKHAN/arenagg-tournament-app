import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import TeamInviteForm from './TeamInviteForm';
export const dynamic='force-dynamic';
export default async function TeamDetail({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params; const sb=await supabaseServer();
 const {data:{user}}=await sb.auth.getUser();
 const {data:team}=await sb.from('teams_public').select('id,slug,name,description,game_id,created_at').eq('slug',slug).maybeSingle(); if(!team) notFound();
 const [{data:game},{data:members},{data:ownerRow}]=await Promise.all([sb.from('games').select('name').eq('id',team.game_id).maybeSingle(),sb.from('team_members').select('user_id,role').eq('team_id',team.id).eq('status','active'),
  user?sb.from('teams').select('created_by').eq('id',team.id).maybeSingle():Promise.resolve({data:null})]);
 const userIds=(members??[]).map(m=>m.user_id); const {data:profiles}=userIds.length?await sb.from('player_profiles_public').select('user_id,username,display_name,avatar_url,region').in('user_id',userIds):{data:[]};
 const profileMap=new Map((profiles??[]).map(p=>[p.user_id,p]));
 return <main className="wrap py-10 sm:py-14"><Link href="/teams" className="text-sm text-cyan-300">← All teams</Link><header className="card mt-5"><p className="text-xs font-black tracking-widest text-accd">{game?.name||'ESPORTS TEAM'}</p><h1 className="mt-2 text-3xl font-black sm:text-4xl">{team.name}</h1><p className="mt-3 max-w-2xl text-sm text-muted">{team.description||'Community esports team.'}</p></header><section className="mt-8"><h2 className="mb-4 text-xl font-black">Active roster</h2>{members?.length?<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{members.map(m=>{const p=profileMap.get(m.user_id);return <article key={m.user_id} className="card"><p className="font-bold">{p?.display_name||'ARENAGG player'}</p><p className="mt-1 text-xs text-muted">{p?.username?'@'+p.username:'Player'} · {m.role}</p>{p?.region&&<p className="mt-2 text-xs text-muted">{p.region}</p>}{p?.username&&<Link href={'/players/'+p.username} className="mt-3 inline-block text-xs font-bold text-cyan-300">View profile →</Link>}</article>})}</div>:<p className="card text-sm text-muted">The team roster has not been published yet.</p>}</section>{user&&ownerRow?.created_by===user.id&&<TeamInviteForm teamId={team.id}/>}</main>;
}