import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import CreateTeamForm from './CreateTeamForm';
export const dynamic='force-dynamic';
export const metadata={title:'Create a Squad | ARENAGG',robots:{index:false,follow:false}};
export default async function NewTeamPage({searchParams}:{searchParams:Promise<{game?:string}>}){
 const params=await searchParams;
 const sb=await supabaseServer();
 const {data:{user}}=await sb.auth.getUser();
 if(!user) redirect('/login');
 const {data:profile}=await sb.from('player_profiles').select('user_id').eq('user_id',user.id).maybeSingle();
 if(!profile) redirect('/player/setup');
 const {data:games}=await sb.from('games').select('id,name').order('name');
 const initialGameId=games?.some(game=>game.id===params.game)?params.game:undefined;
 return <main className="mx-auto min-h-[70vh] max-w-2xl px-4 py-12 text-white sm:px-8"><Link href="/player" className="text-sm text-cyan-300">← Player space</Link><p className="mt-6 text-xs font-black uppercase tracking-[.25em] text-cyan-300">Optional squad setup</p><h1 className="mt-2 text-3xl font-black">Create your squad</h1><p className="mb-7 mt-2 text-sm text-slate-400">Choose your squad name and game. If your teammates already have ARENAGG profiles, their in-game UIDs are enough to send them invitations. You can also create the squad now and invite players later.</p>{games?.length?<CreateTeamForm userId={user.id} games={games} initialGameId={initialGameId}/>:<p className="rounded-xl border border-amber-300/20 p-4 text-sm text-amber-200">Game catalog is unavailable until the platform database migration is applied.</p>}</main>;
}
