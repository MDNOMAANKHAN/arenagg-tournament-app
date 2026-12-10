'use server';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {supabaseServer} from '@/lib/supabase/server';
export async function acceptTeamInvite(form:FormData){
 const team_id=String(form.get('team_id')||'');const sb=await supabaseServer();const {data:{user},error:authError}=await sb.auth.getUser();if(authError||!user) redirect('/login');
 if(!team_id) redirect('/player?invite=invalid');
 const {error}=await sb.from('team_members').update({status:'active'}).eq('team_id',team_id).eq('user_id',user.id).eq('status','invited');
 if(error) redirect('/player?invite=failed');
 revalidatePath('/player');revalidatePath('/teams');redirect('/player?invite=accepted');
}