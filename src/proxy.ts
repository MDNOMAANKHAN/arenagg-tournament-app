import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const ADMIN_HOST = (process.env.ADMIN_HOST || 'app.arenagg.live').trim().toLowerCase();
const PUBLIC_HOST = 'arenagg.live';

export async function proxy(req: NextRequest) {
  const p = req.nextUrl.pathname;
  const host = req.nextUrl.hostname.toLowerCase();
  const isAdminPage = p === '/admin' || p.startsWith('/admin/');
  const isAdminApi = p === '/api/admin' || p.startsWith('/api/admin/');
  const isAdminPath = isAdminPage || isAdminApi;

  // Production admin pages and APIs are restricted to the dedicated admin hostname.
  // Vercel preview deployments must expose admin routes for pre-merge review;
  // authentication and MFA remain required on every preview admin request.
  const isPreviewDeployment = process.env.VERCEL_ENV === 'preview';
  if (isAdminPath && host !== ADMIN_HOST && !isPreviewDeployment) {
    return new NextResponse(null, { status: 404 });
  }
  if (host === ADMIN_HOST && !isAdminPath && !isPreviewDeployment) {
    return NextResponse.redirect(new URL('https://' + PUBLIC_HOST + '/'));
  }
  if (!isAdminPath) return NextResponse.next();

  let res = NextResponse.next({ request: req });

  type CookieToSet = {
    name: string;
    value: string;
    options?: Parameters<typeof res.cookies.set>[2];
  };

  const sb = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list: CookieToSet[]) => {
          list.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    }
  );

  const isLoginPage = p === '/admin/login';
  const isMfaPage = p === '/admin/mfa';

  // Admin mutations are same-origin only to reduce cookie-based CSRF risk.
  if (isAdminApi && !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase())) {
    const origin = req.headers.get('origin');
    try {
      if (!origin || new URL(origin).host.toLowerCase() !== req.nextUrl.host.toLowerCase()) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  const {
    data: { user },
  } = await sb.auth.getUser();

  if (isLoginPage && !user) return res;

  if (!user) {
    if (isAdminApi) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/admin/login', req.url));
  }

  const { data: admin, error } = await sb
    .from('admins')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !admin) {
    if (isAdminApi) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.redirect(new URL('/admin/login?denied=1', req.url));
  }

  // Require a verified TOTP factor and an AAL2 session for every admin page
  // and API route. The MFA setup/challenge page is the only exception.
  const [{ data: factors, error: factorsError }, { data: assurance, error: assuranceError }] =
    await Promise.all([
      sb.auth.mfa.listFactors(),
      sb.auth.mfa.getAuthenticatorAssuranceLevel(),
    ]);

  const hasVerifiedTotp = !factorsError && Boolean(
    factors?.totp?.some((factor) => factor.status === 'verified')
  );
  const hasAal2 = !assuranceError && assurance?.currentLevel === 'aal2';
  const mfaSatisfied = hasVerifiedTotp && hasAal2;

  if (isMfaPage) {
    if (mfaSatisfied) return NextResponse.redirect(new URL('/admin', req.url));
    return res;
  }

  if (!mfaSatisfied) {
    if (isAdminApi) {
      return NextResponse.json(
        { error: 'MFA_REQUIRED', message: 'Complete authenticator verification to continue.' },
        { status: 403 }
      );
    }
    return NextResponse.redirect(new URL('/admin/mfa', req.url));
  }

  if (isLoginPage) {
    return NextResponse.redirect(new URL('/admin', req.url));
  }

  return res;
}

export const config = {
  // Run on application routes so the dedicated hostname is constrained too.
  // Static assets are excluded; public requests exit above without a Supabase call.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)).*)'],
};
