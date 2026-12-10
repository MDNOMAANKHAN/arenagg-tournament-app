import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import ProfileEditor from './ProfileEditor';
import GameAccountsEditor from './GameAccountsEditor';
import { acceptTeamInvite } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Player Space | ARENAGG', robots: { index: false, follow: false } };

export default async function PlayerPage() {
  const supabase = await supabaseServer();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect('/login');
  const [{ data: profile }, { data: teams }, { data: achievements }, { data: games }, { data: gameAccounts }, { data: invites }] = await Promise.all([
    supabase.from('player_profiles').select('username,display_name,bio,region,avatar_url,is_public').eq('user_id', user.id).maybeSingle(),
    supabase.from('team_members').select('team_id,role,teams:teams(id,slug,name)').eq('user_id', user.id).eq('status','active'),
    supabase.from('achievements').select('id,title,description,badge_key,verified_at').eq('user_id',user.id).eq('status','verified').order('verified_at',{ascending:false}).limit(12),
    supabase.from('games').select('id,name').order('name'),
    supabase.from('player_game_accounts').select('id,game_id,game_handle,verification_status').eq('user_id',user.id).order('created_at'),
    supabase.from('team_members').select('team_id,role,teams:teams(name,slug)').eq('user_id',user.id).eq('status','invited'),
  ]);
  if (!profile) redirect('/player/setup');
  return <main className="mx-auto min-h-[75vh] w-full max-w-6xl px-4 py-10 text-white sm:px-8">
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[.25em] text-cyan-300">Player portal</p><h1 className="mt-2 text-3xl font-black sm:text-4xl">Your competitive home</h1><p className="mt-2 text-sm text-slate-400">Manage your identity, teams and verified achievements.</p></div><form action="/auth/signout" method="post"><button className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-bold text-slate-300 hover:border-cyan-300/40">Sign out</button></form></header>
    <div className="mb-8 grid gap-3 sm:grid-cols-3"><div className="rounded-2xl border border-cyan-300/15 bg-cyan-300/[.05] p-5"><p className="text-xs text-slate-400">PLAYER ACCOUNT</p><p className="mt-2 break-all font-bold">{profile.display_name || user.email || 'Player'}</p><p className="mt-1 text-xs text-slate-500">@{profile.username}</p></div><div className="rounded-2xl border border-white/10 bg-white/[.025] p-5"><p className="text-xs text-slate-400">ACTIVE TEAMS</p><p className="mt-2 text-3xl font-black">{teams?.length ?? 0}</p><Link href="/teams/new" className="mt-1 inline-block text-xs font-bold text-cyan-300">Create a team →</Link></div><div className="rounded-2xl border border-white/10 bg-white/[.025] p-5"><p className="text-xs text-slate-400">VERIFIED ACHIEVEMENTS</p><p className="mt-2 text-3xl font-black">{achievements?.length ?? 0}</p><Link href="/leaderboards" className="mt-1 inline-block text-xs font-bold text-cyan-300">View standings →</Link></div></div>
    <section className="mb-8"><div className="mb-4"><h2 className="text-xl font-black">Player profile</h2><p className="mt-1 text-sm text-slate-400">Your profile stays private until you opt in. Contact details and game IDs are never displayed publicly.</p></div><ProfileEditor userId={user.id} profile={profile} /></section>
    {invites?.length ? <section className="mb-8 rounded-2xl border border-cyan-300/20 bg-cyan-300/[.04] p-5"><h2 className="font-black">Team invitations</h2><div className="mt-3 grid gap-3 sm:grid-cols-2">{invites.map((invite:any)=><form key={invite.team_id} action={acceptTeamInvite} className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-950/60 p-3"><input type="hidden" name="team_id" value={invite.team_id}/><span className="min-w-0"><span className="block font-bold">{invite.teams?.name||'Team invitation'}</span><span className="text-xs text-slate-500">Invited as {invite.role}</span></span><button className="rounded-lg bg-cyan-500 px-3 py-2 text-xs font-black text-slate-950">Accept</button></form>)}</div></section> : null}
    <section className="mb-8"><GameAccountsEditor userId={user.id} games={games??[]} accounts={gameAccounts??[]} /></section>
    <section className="grid gap-6 lg:grid-cols-2"><div className="rounded-2xl border border-white/10 bg-white/[.025] p-5"><div className="flex items-center justify-between gap-3"><h2 className="font-black">Your teams</h2><Link href="/teams/new" className="text-xs font-bold text-cyan-300">+ Create team</Link></div>{teams?.length ? <ul className="mt-4 grid gap-3">{teams.map((item:any)=><li key={item.team_id} className="rounded-xl border border-white/10 p-3"><Link className="font-bold text-white hover:text-cyan-300" href={item.teams?.slug ? '/teams/'+item.teams.slug : '/teams'}>{item.teams?.name || 'Team'}</Link><p className="mt-1 text-xs text-slate-400">{item.role}</p></li>)}</ul> : <p className="mt-4 text-sm text-slate-400">No teams yet. Create a team or ask a captain to invite you.</p>}</div><div className="rounded-2xl border border-white/10 bg-white/[.025] p-5"><h2 className="font-black">Verified achievements</h2>{achievements?.length ? <ul className="mt-4 grid gap-3">{achievements.map((a:any)=><li key={a.id} className="rounded-xl border border-emerald-300/15 bg-emerald-300/[.04] p-3"><p className="font-bold">{a.title}</p><p className="mt-1 text-xs text-slate-400">{a.description}</p></li>)}</ul> : <p className="mt-4 text-sm text-slate-400">Verified tournament achievements will appear here once organizers publish them.</p>}</div></section>
    <div className="mt-8 flex flex-wrap gap-3"><Link href="/tournaments" className="rounded-xl bg-cyan-500 px-5 py-3 text-sm font-black text-slate-950">Explore tournaments</Link><Link href="/teams" className="rounded-xl border border-white/15 px-5 py-3 text-sm font-bold">Browse teams</Link><Link href="/news" className="rounded-xl border border-white/15 px-5 py-3 text-sm font-bold">Community news</Link></div>
  </main>;
}
