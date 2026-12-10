import { NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const requestedNext = url.searchParams.get('next');
  const safeNext = requestedNext?.startsWith('/') && !requestedNext.startsWith('//') ? requestedNext : null;

  if (!code) return NextResponse.redirect(new URL('/login?error=confirmation', url.origin));

  const supabase = await supabaseServer();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL('/login?error=confirmation', url.origin));

  if (safeNext === '/auth/update-password') {
    return NextResponse.redirect(new URL('/auth/update-password', url.origin));
  }

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL('/login', url.origin));

  const { data: profile, error: profileError } = await supabase
    .from('player_profiles').select('user_id').eq('user_id', user.id).maybeSingle();

  if (profileError) return NextResponse.redirect(new URL('/login?error=profile-check', url.origin));
  if (profile) return NextResponse.redirect(new URL(safeNext || '/', url.origin));
  const setupUrl = new URL('/player/setup', url.origin);
  if (safeNext) setupUrl.searchParams.set('next', safeNext);
  return NextResponse.redirect(setupUrl);
}
