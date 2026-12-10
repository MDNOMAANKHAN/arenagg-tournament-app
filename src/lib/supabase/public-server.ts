import { createClient } from '@supabase/supabase-js';

// Public read-only client: deliberately does not forward a signed-in user's
// cookies. Use it only for pages backed by explicit public read models.
export function supabasePublicServer() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
  );
}
