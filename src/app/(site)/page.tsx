import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import GameShowcase from '@/components/GameShowcase';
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
          {/* RESTORED GAME-PHOTO HERO */}
        <section className="arena-hero arena-animate relative mt-4 overflow-hidden rounded-3xl border border-blue-300/15 p-7 shadow-2xl shadow-blue-950/30 backdrop-blur-xl sm:p-12 lg:p-16">

          <Image
            src="/games/hero-gaming.jpg"
            alt=""
            fill
            priority
            fetchPriority="high"
            quality={60}
            sizes="100vw"
            className="arena-hero-image"
          />

          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-blue-500/15 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-cyan-400/10 blur-[100px]" />

          <div className="relative z-10 max-w-2xl">

            <span className="arena-badge inline-flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
              ✦ India's Community Esports Platform
            </span>

            <h1 className="mt-7 text-5xl font-black tracking-tight text-white sm:text-7xl lg:text-8xl">
              ARENA
              <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                GG
              </span>
            </h1>

            <p className="mt-5 text-xl font-extrabold tracking-wide text-blue-100 sm:text-3xl">
              Play. Compete. Rise.
            </p>

            <p className="mt-5 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
              Discover tournaments, connect with players and compete
              in Free Fire MAX, BGMI and Valorant.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">

              <Link
                href="#tournaments"
                className="arena-glass-button group transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/25"
              >
                Explore Tournaments
                <span className="ml-2 inline-block transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <Link
                href="/results"
                className="arena-glass-button arena-glass-secondary transition duration-300 hover:-translate-y-1 hover:border-cyan-400/50 hover:text-cyan-300"
              >
                View Results
              </Link>

            </div>

            <div className="mt-8 flex flex-wrap gap-3">
             
              <span className="arena-badge">🎮 Community Gaming</span>
            </div>

          </div>
        </section>

        {/* GAME SHOWCASE */}
        <section className="mt-12">
          <GameShowcase />
        </section>

          <section className="mt-12">
            <GameShowcase />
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
              ['02', 'Choose how to register', 'Create a player profile for player features, or continue as a guest without an account.'],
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
