import { redirect } from 'next/navigation';
import { supabaseServer } from '@/lib/supabase/server';
import ProfileEditor from '../ProfileEditor';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Complete Player Profile | ARENAGG', robots: { index: false, follow: false } };

export default async function PlayerSetupPage() {
  const supabase = await supabaseServer();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect('/login');
  const { data: profile, error: profileError } = await supabase
    .from('player_profiles')
    .select('username,display_name,bio,region,avatar_url,is_public')
    .eq('user_id', user.id)
    .maybeSingle();
  if (profileError) throw new Error('Unable to load your player profile. Please refresh and try again.');
  if (profile) redirect('/');
  return <main className="mx-auto min-h-[75vh] w-full max-w-2xl px-4 py-12 text-white sm:px-8">
    <p className="text-xs font-black uppercase tracking-[.25em] text-cyan-300">Welcome to ARENAGG</p>
    <h1 className="mt-3 text-3xl font-black sm:text-4xl">Create your player profile</h1>
    <p className="mt-3 mb-8 text-sm leading-6 text-slate-400">First, tell the community who you are. Your username, display name and region are required. Squad creation is optional — you can create a team or join friends later from your player space.</p>
    <ProfileEditor userId={user.id} profile={profile} completionRedirect="/" />
  </main>;
}
