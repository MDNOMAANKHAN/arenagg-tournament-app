import type { Metadata } from 'next';
import Link from 'next/link';
import TournamentCard from '@/components/TournamentCard';
import { supabasePublicServer } from '@/lib/supabase/public-server';
import type { PublicTournament } from '@/lib/format';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "ARENAGG | Online Esports Tournaments",
  description:
    "Discover Free Fire MAX, BGMI and Valorant community esports tournaments on ARENAGG. Browse events, check rules and register your squad.",
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    title: 'ARENAGG | Play. Compete. Rise.',
    description: 'Discover community esports tournaments for Free Fire MAX, BGMI and Valorant.',
    url: '/',
    siteName: 'ARENAGG',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ARENAGG | Play. Compete. Rise.',
    description: 'Browse community esports tournaments and compete with your squad.',
  },
};

const games = [
  { name: 'Free Fire MAX', short: 'FREE FIRE MAX', detail: 'Squad battles and community competitions', symbol: '🔥', href: '/tournaments?game=free-fire-max' },
  { name: 'BGMI', short: 'BATTLEGROUNDS MOBILE INDIA', detail: 'Team up, compete and climb the rankings', symbol: '🎯', href: '/tournaments?game=bgmi' },
  { name: 'Valorant', short: 'VALORANT', detail: 'Tactical team competitions', symbol: '⚡', href: '/tournaments?game=valorant' },
];

export default async function HomePage() {
  const sb = supabasePublicServer();
  const now = new Date().toISOString();
  const { data } = await sb
    .from('tournament_public')
    .select('*')
    .in('status', ['open', 'closed', 'live'])
    .or(`starts_at.gt.${now},status.eq.live`)
    .order('starts_at')
    .limit(3);
  const tournaments = (data ?? []) as PublicTournament[];

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'ARENAGG',
    url: 'https://arenagg.live/',
    description: 'Community esports tournaments for Free Fire MAX, BGMI and Valorant.',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://arenagg.live/tournaments',
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <main className="arena-page relative min-h-screen overflow-hidden bg-[#050b18] text-white">
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-600/[0.10] blur-[120px]" />
          <div className="absolute -right-40 top-[25%] h-96 w-96 rounded-full bg-cyan-500/[0.09] blur-[120px]" />
          <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-indigo-500/[0.07] blur-[120px]" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8">
          <section className="grid min-h-[590px] items-center gap-10 py-16 lg:grid-cols-[1.15fr_.85fr] lg:py-20">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[0.06] px-4 py-2 text-[10px] font-black tracking-[0.22em] text-cyan-200 sm:text-xs">
                <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
                COMMUNITY ESPORTS PLATFORM
              </p>
              <h1 className="mt-7 max-w-3xl text-5xl font-black leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
                Play. Compete.
                <span className="block bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-400 bg-clip-text text-transparent">Rise together.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                Find your next competition, bring your squad and follow every result. Explore community tournaments for Free Fire MAX, BGMI and Valorant — no account needed to browse.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/tournaments" className="inline-flex min-h-14 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-7 text-sm font-black text-white shadow-lg shadow-cyan-500/20 transition hover:-translate-y-1 hover:shadow-cyan-500/30">
                  Explore tournaments <span className="ml-2" aria-hidden="true">→</span>
                </Link>
                <Link href="/about" className="inline-flex min-h-14 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] px-7 text-sm font-bold text-slate-200 transition hover:border-cyan-300/40 hover:text-cyan-200">
                  Discover ARENAGG
                </Link>
              </div>
              <p className="mt-5 text-xs leading-6 text-slate-500">Browse freely as a guest. A player account is optional. Create one only if you want a player profile, teams and player features.</p>
            </div>

            <div className="relative mx-auto w-full max-w-lg">
              <div aria-hidden="true" className="absolute inset-8 rounded-full bg-cyan-400/10 blur-3xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-cyan-300/20 bg-gradient-to-br from-[#10213b] via-[#0b1425] to-[#080e1b] p-6 shadow-2xl shadow-blue-950/50 sm:p-8">
                <div className="flex items-center justify-between border-b border-white/10 pb-5">
                  <div><p className="text-[10px] font-black tracking-[0.22em] text-cyan-300">THE ARENA</p><p className="mt-1 text-lg font-black">Choose your game</p></div>
                  <span className="rounded-xl border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs font-black text-cyan-200">GG</span>
                </div>
                <div className="mt-5 grid gap-3">
                  {games.map((game, index) => (
                    <Link key={game.name} href={game.href} className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-4 transition hover:-translate-y-0.5 hover:border-cyan-300/40 hover:bg-cyan-300/[0.06]">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-300/15 bg-cyan-300/[0.07] text-2xl">{game.symbol}</span>
                      <span className="min-w-0 flex-1"><span className="block text-[9px] font-bold tracking-[0.16em] text-slate-500">{game.short}</span><span className="mt-1 block font-black text-white">{game.name}</span><span className="mt-1 block text-xs text-slate-400">{game.detail}</span></span>
                      <span className="text-cyan-300 transition group-hover:translate-x-1">→</span>
                    </Link>
                  ))}
                </div>
                <div className="mt-5 rounded-xl border border-blue-300/10 bg-blue-400/[0.05] p-4 text-center text-xs leading-6 text-slate-400">Discover events, review the rules and decide when you’re ready to compete.</div>
              </div>
            </div>
          </section>

          <section className="pb-16">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div><p className="text-xs font-black tracking-[0.25em] text-cyan-300">FIND YOUR MATCH</p><h2 className="mt-2 text-3xl font-black sm:text-4xl">Featured tournaments</h2><p className="mt-2 text-sm text-slate-400">Upcoming and live community competitions.</p></div>
              <Link href="/tournaments" className="text-sm font-bold text-cyan-300 hover:text-white">View all tournaments →</Link>
            </div>
            {tournaments.length ? (
              <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {tournaments.map((t, i) => <div key={t.id} className="h-full"><TournamentCard t={t} i={i} /></div>)}
              </div>
            ) : (
              <div className="rounded-2xl border border-blue-300/15 bg-[#0b1424]/80 px-6 py-12 text-center">
                <div className="text-4xl" aria-hidden="true">🏆</div>
                <h3 className="mt-4 text-xl font-black">New competitions are on the way</h3>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-slate-400">There are no upcoming or live tournaments to display right now. Browse the tournament hub and check back for new events.</p>
                <Link href="/tournaments" className="mt-5 inline-flex min-h-11 items-center rounded-xl border border-cyan-300/25 px-5 text-sm font-bold text-cyan-200 hover:bg-cyan-300/10">Browse tournament hub</Link>
              </div>
            )}
          </section>

          <section className="grid gap-5 border-y border-white/10 py-14 sm:grid-cols-3">
            {[
              ['01', 'Discover', 'Browse public tournaments, formats, schedules, entry details and published rules.'],
              ['02', 'Get ready', 'Create your player profile when you decide to register or use player features.'],
              ['03', 'Compete', 'Submit your registration and follow published event updates and results.'],
            ].map(([number, heading, detail]) => (
              <article key={number} className="rounded-2xl border border-white/10 bg-white/[0.025] p-6">
                <p className="text-xs font-black tracking-[0.2em] text-cyan-300">{number} / HOW IT WORKS</p>
                <h3 className="mt-4 text-xl font-black">{heading}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-400">{detail}</p>
              </article>
            ))}
          </section>

          <section className="py-16 text-center">
            <p className="text-xs font-black tracking-[0.25em] text-cyan-300">READY WHEN YOU ARE</p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">Your next match starts here.</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-400">No account is required to explore ARENAGG. When you tap Register, you can submit as a guest or optionally sign in to connect your player account.</p>
            <Link href="/tournaments" className="mt-7 inline-flex min-h-12 items-center rounded-xl bg-cyan-500 px-7 text-sm font-black text-slate-950 transition hover:bg-cyan-300">Find a tournament <span className="ml-2">→</span></Link>
          </section>
        </div>
      </main>
    </>
  );
}
