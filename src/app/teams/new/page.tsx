import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import CreateTeamForm from './CreateTeamForm';
export const dynamic='force-dynamic';
export const metadata={title:'Create a Team | ARENAGG',robots:{index:false,follow:false}};
export default async function NewTeamPage(){
 const sb=await supabaseServer(); const {data:{user}}=await sb.auth.getUser(); if(!user) redirect('/login');
 const {data:games}=await sb.from('games').select('id,name').order('name');
 return <main className="mx-auto min-h-[70vh] max-w-2xl px-4 py-12 text-white sm:px-8"><Link href="/player" className="text-sm text-cyan-300">← Player space</Link><p className="mt-6 text-xs font-black uppercase tracking-[.25em] text-cyan-300">Team management</p><h1 className="mt-2 text-3xl font-black">Create your squad</h1><p className="mb-7 mt-2 text-sm text-slate-400">Create a public team page and become its first captain. You can add teammates after creation.</p>{games?.length?<CreateTeamForm userId={user.id} games={games}/>:<p className="rounded-xl border border-amber-300/20 p-4 text-sm text-amber-200">Game catalog is unavailable until the platform database migration is applied.</p>}</main>;
}