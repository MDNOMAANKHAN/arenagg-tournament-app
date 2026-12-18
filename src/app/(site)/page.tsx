
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import GameShowcase from "@/components/GameShowcase";
import ArenaMotionExperience from "@/components/ArenaMotionExperience";
import { supabaseServer } from "@/lib/supabase/server";
import TournamentCard from "@/components/TournamentCard";
import type { PublicTournament } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free Fire MAX, BGMI & Valorant Tournaments in India | ARENAGG",
  description:
    "Find community esports tournaments in India for Free Fire MAX, BGMI and Valorant on ARENAGG. Compare event formats, schedules, team sizes, entry details and rules, then register and view published results.",
  keywords: [
    "Free Fire MAX tournaments India",
    "Free Fire MAX esports tournaments",
    "BGMI tournaments India",
    "Valorant tournaments India",
    "online gaming tournaments India",
    "esports tournaments India",
    "mobile esports competitions",
    "Free Fire custom room tournaments",
    "gaming tournament registration",
    "community esports India",
    "ARENAGG",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: "Free Fire MAX, BGMI & Valorant Tournaments in India | ARENAGG",
    description:
      "Discover Indian community esports tournaments for Free Fire MAX, BGMI and Valorant. Check event formats, schedules, registration details and published results on ARENAGG.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Fire MAX, BGMI & Valorant Tournaments in India | ARENAGG",
    description:
      "Find community tournaments in India for Free Fire MAX, BGMI and Valorant. Compare event details, follow registration updates and view published results on ARENAGG.",
  },
};

const homepageFaqs = [
  {
    question: "What is the official ARENAGG website?",
    answer: "The official website for this ARENAGG community esports platform is https://arenagg.live/. Use this domain for its tournament listings, registration instructions, tracking and published results.",
  },
  {
    question: "Is ARENAGG.live the same as other ArenaGG websites?",
    answer: "ARENAGG at arenagg.live identifies this independent community esports website. Other services using similar ArenaGG names or different domains are separate websites; ARENAGG.live does not claim to own or represent them.",
  },
  {
    question: "What games can I find tournaments for on ARENAGG?",
    answer: "ARENAGG features community tournaments for Free Fire MAX, BGMI and Valorant. Available events and formats depend on the tournaments currently published.",
  },
  {
    question: "How do I join an ARENAGG tournament?",
    answer: "Choose an open tournament, review its details, rules, date, team size and entry fee, then use its registration form. Registration instructions are shown on each event page.",
  },
  {
    question: "Do I need an account to register?",
    answer: "ARENAGG public tournament registration does not require a player account. Follow the event registration form and save the registration ID provided after registration.",
  },
  {
    question: "How can I check my registration?",
    answer: "Use the Track Registration page at https://arenagg.live/track and enter the registration details requested there.",
  },
  {
    question: "Where can I see tournament results?",
    answer: "Published competition results are listed on the ARENAGG Results page at https://arenagg.live/results.",
  },
  {
    question: "Are ARENAGG tournaments free to enter?",
    answer: "Entry fees vary by event. Check the specific tournament details and registration page for the fee and payment instructions before registering.",
  },
  {
    question: "Is ARENAGG affiliated with game publishers?",
    answer: "ARENAGG is an independent community esports website and is not affiliated with or endorsed by the publishers of the games featured.",
  },
];

const homepageFaqStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://arenagg.live/#homepage",
      url: "https://arenagg.live/",
      name: "Free Fire MAX, BGMI & Valorant Tournaments in India | ARENAGG",
      description: "Discover independent community esports tournaments in India for Free Fire MAX, BGMI and Valorant. Compare event formats, eligibility, schedules, registration details and published results.",
      inLanguage: "en-IN",
      dateModified: "2026-12-12",
      isPartOf: { "@id": "https://arenagg.live/#website" },
      about: { "@id": "https://arenagg.live/#organization" },
      author: { "@id": "https://arenagg.live/#organization" },
      publisher: { "@id": "https://arenagg.live/#organization" },
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: [".arena-hero h1", ".arena-hero h2", ".arena-homepage-summary"]
      },
      keywords: ["Free Fire MAX tournaments India", "Free Fire MAX esports tournaments", "BGMI tournaments India", "Valorant tournaments India", "online gaming tournaments India", "esports tournaments India", "mobile esports competitions", "community esports India", "gaming tournament registration", "ARENAGG"],
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://arenagg.live/#breadcrumb",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://arenagg.live/" }
      ]
    },
    {
      "@type": "FAQPage",
      "@id": "https://arenagg.live/#faq",
      mainEntity: homepageFaqs.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ],
};

type HomeProps = {
  searchParams: Promise<{
    game?: string;
  }>;
};

export default async function HomePage({ searchParams }: HomeProps) {
  const { game } = await searchParams;
  // Existing Supabase data fetching — preserved
  const sb = await supabaseServer();

  const { data: games } = await sb
    .from("games")
    .select("slug,name")
    .order("name");

  // Only filter by a slug that actually exists, so a stale/typo'd ?game= link
  // (e.g. ?game=freefire) still shows the full list instead of an empty page.
  const gameSlugs = new Set((games ?? []).map((g) => g.slug));
  const activeGame =
    game && gameSlugs.has(game)
      ? game
      : "";

  // Match the public /tournaments listing so both pages show the same
  // upcoming and live events, including events whose registration is closed.
  const now = new Date().toISOString();
  let q = sb
    .from("tournament_public")
    .select("*")
    .in("status", ["open", "closed", "live"])
    .or(`starts_at.gt.${now},status.eq.live`)
    .order("starts_at");

  if (activeGame) {
    q = q.eq("game_slug", activeGame);
  }

  const { data } = await q;
  const ts = (data ?? []) as PublicTournament[];

  const steps = [
    [
      "Pick a tournament",
      "See the date, time, team size and slots left.",
    ],
    [
      "Register your team",
      "No account needed. Add captain, teammates and gaming IDs.",
    ],
    [
      "Get your ID",
      "Save your registration ID. The organizer approves your team.",
    ],
  ];

  return (
    <main className="arena-page relative min-h-screen overflow-hidden px-4 py-8 sm:px-8">

      {/* BACKGROUND GLOW */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-600/[0.08] blur-[120px]" />
        <div className="absolute -right-40 top-[35%] h-96 w-96 rounded-full bg-cyan-500/[0.07] blur-[120px]" />
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-indigo-500/[0.06] blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl">

        {/* HERO SECTION */}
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

            <h2 className="mt-4 text-base font-bold text-cyan-100 sm:text-lg">
              Online community esports tournaments in India
            </h2>

            <p className="arena-homepage-summary mt-3 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
              ARENAGG is an independent community esports platform in India where players can discover online tournaments for Free Fire MAX, BGMI and Valorant. Compare event dates, game modes, team sizes, entry fees and rules before registering. Follow event updates, track your registration and check published competition results on the official ARENAGG website.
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

        {/* PLAYER EXPERIENCE: QUICK START */}
        <section className="arena-premium-card relative mt-12 overflow-hidden rounded-3xl border border-cyan-300/20 bg-gradient-to-br from-[#10203a]/90 to-[#081221]/90 p-6 shadow-xl shadow-blue-950/20 backdrop-blur-xl sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="relative grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="text-xs font-black tracking-[0.3em] text-cyan-300">PLAYER GUIDE</p>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">New to ARENAGG?</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">Start here: find a tournament for your game, check the details and rules, then follow the joining instructions. Save your registration ID and check updates before match day.</p>
            </div>
            <div className="relative flex flex-wrap gap-3">
              <Link href="#tournaments" className="arena-glass-button group transition hover:-translate-y-1">Find a tournament <span className="ml-2 transition group-hover:translate-x-1">→</span></Link>
              <Link href="/results" className="arena-glass-button arena-glass-secondary transition hover:-translate-y-1">View results</Link>
              <Link href="/about" className="arena-glass-button arena-glass-secondary transition hover:-translate-y-1">How ARENAGG works</Link>
              <Link href="/track" className="arena-glass-button arena-glass-secondary transition hover:-translate-y-1">Track my registration</Link>
            </div>
          </div>
        </section>


        {/* GAME SHOWCASE */}
        <section className="mt-12">
          <GameShowcase />
        </section>

        <ArenaMotionExperience />

                {/* HOW IT WORKS */}
        <section className="relative mt-20">

          <div className="mb-8">
            <p className="text-xs font-black tracking-[0.3em] text-cyan-300">
              GET STARTED
            </p>

            <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
              How ARENAGG works
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
              Three simple steps to join the competition and play with your team.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">

            {steps.map(([heading, description], i) => (
              <div
                key={heading}
                className="arena-premium-card group relative overflow-hidden rounded-2xl border border-blue-300/15 bg-gradient-to-br from-[#101d35]/90 to-[#080f20]/90 p-6 shadow-lg shadow-blue-950/20 backdrop-blur-xl transition duration-500 hover:-translate-y-2 hover:border-cyan-300/40 hover:shadow-xl hover:shadow-cyan-500/10"
                style={{
                  animation: "fadeInUp .6s ease-out both",
                  animationDelay: `${i * 120}ms`,
                }}
              >

                <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-blue-500/10 blur-3xl transition duration-500 group-hover:bg-cyan-400/20" />

                <div className="relative flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-300/25 bg-cyan-400/10 text-sm font-black text-cyan-200 shadow-lg shadow-cyan-500/10">
                    0{i + 1}
                  </div>

                  <span className="text-2xl text-white/20 transition duration-300 group-hover:scale-125 group-hover:text-cyan-300">
                    ✦
                  </span>
                </div>

                <h3 className="relative mb-3 mt-7 text-xl font-extrabold text-white transition group-hover:text-cyan-200">
                  {heading}
                </h3>

                <p className="relative text-sm leading-7 text-slate-400">
                  {description}
                </p>

              </div>
            ))}

          </div>
        </section>

        {/* SEARCH-READY PLATFORM OVERVIEW */}
        <section aria-labelledby="platform-overview-heading" className="relative mt-16 rounded-3xl border border-blue-300/15 bg-[#0b1424]/75 p-6 sm:p-9">
          <p className="text-xs font-black tracking-[0.3em] text-cyan-300">ABOUT THE PLATFORM</p>
          <h2 id="platform-overview-heading" className="mt-3 text-2xl font-black text-white sm:text-3xl">Community esports tournaments in India</h2>
          <div className="mt-5 grid gap-6 text-sm leading-7 text-slate-300 md:grid-cols-2">
            <div>
              <h3 className="text-lg font-bold text-white">One place to discover competitions</h3>
              <p className="mt-3">ARENAGG helps players find community-run online esports competitions and understand what is required before they join. The platform covers Free Fire MAX, BGMI and Valorant. Each published event should be treated individually: its game mode, team size, eligibility, match schedule, entry fee, prize terms and registration window are set out in its own listing. Availability can change, so players should always check the current tournament page instead of relying on an old post or an unofficial message.</p>
              <p className="mt-3">Players can browse available tournaments, compare the published details and follow the registration instructions for an eligible event. Where a registration ID is provided, keep it safe and use the official tracking page to check the status. Match updates and event-specific instructions should be taken from the official ARENAGG website and the communication route stated on the event page.</p>
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Games, fair play and clear event details</h3>
              <p className="mt-3">Free Fire MAX and BGMI players can look for mobile battle royale and team-based community competitions, while Valorant players can look for tactical team esports events. The exact format is not the same for every competition. Check whether an event is solo, duo, squad or team-based, confirm the permitted roster size and make sure every participant meets the stated rules before submitting a registration.</p>
              <p className="mt-3">Before paying an entry fee, read the event's payment recipient, cancellation and refund conditions, prize eligibility and payout terms. Never share account passwords, one-time passwords, UPI PINs or banking credentials. ARENAGG is an independent community platform and is not affiliated with or endorsed by the publishers of the games featured. Public results are shown when they have been reviewed and published; private registration details and payment evidence should not be displayed as public content.</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-4 text-sm font-bold">
            <Link href="/tournaments" className="text-cyan-300">Browse tournaments →</Link>
            <Link href="/guides" className="text-cyan-300">Read player guides →</Link>
            <Link href="/faq" className="text-cyan-300">Registration FAQs →</Link>
            <Link href="/results" className="text-cyan-300">Published results →</Link>
          </div>
        </section>

        {/* TOURNAMENT SECTION */}
        <section id="tournaments" className="relative mt-20 scroll-mt-24 pb-12">

          <div className="mb-8 flex flex-col justify-between gap-6 xl:flex-row xl:items-end">

            <div>
              <p className="text-xs font-black tracking-[0.3em] text-cyan-300">
                COMPETE NOW
              </p>

              <h2 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
                Tournaments
              </h2>

              <p className="mt-3 text-sm text-slate-400 sm:text-base">
                Find your next competition and bring your team to victory.
              </p>
            </div>

            {/* EXISTING GAME FILTERS — PRESERVED */}
            <div className="flex flex-wrap gap-2">

              <Link
                scroll={false}
                href="/#tournaments"
                className={`arena-glass-button arena-glass-secondary rounded-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-300/50 ${
                  !activeGame
                    ? "border-cyan-300/60 bg-cyan-400/10 text-cyan-200 shadow-lg shadow-cyan-500/10"
                    : ""
                }`}
              >
                All
              </Link>

              {(games ?? []).map((g) => (
                <Link
                  scroll={false}
                  key={g.slug}
                  href={`/?game=${g.slug}#tournaments`}
                  className={`arena-glass-button arena-glass-secondary rounded-xl transition duration-300 hover:-translate-y-1 hover:border-cyan-300/50 ${
                    activeGame === g.slug
                      ? "border-cyan-300/60 bg-cyan-400/10 text-cyan-200 shadow-lg shadow-cyan-500/10"
                      : ""
                  }`}
                >
                  {g.name}
                </Link>
              ))}

            </div>
          </div>

          {/* TOURNAMENT CARDS — EXISTING DATA AND COMPONENT PRESERVED */}
          {ts.length ? (

            <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {ts.map((t, i) => (
                <div
                  key={t.id}
                  className="arena-animate h-full"
                  style={{
                    animation: "fadeInUp .6s ease-out both",
                    animationDelay: `${Math.min(i * 100, 600)}ms`,
                  }}
                >
                  <div className="h-full transition duration-300 hover:-translate-y-1">
                    <TournamentCard t={t} i={i} />
                  </div>
                </div>
              ))}

            </div>

          ) : (

            <div className="arena-premium-card relative overflow-hidden rounded-2xl border border-blue-300/15 bg-[#0b1424]/80 px-5 py-16 text-center shadow-xl shadow-blue-950/20 backdrop-blur-xl">

              <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-72 -translate-x-1/2 rounded-full bg-blue-500/10 blur-[70px]" />

              <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-400/10 text-4xl shadow-lg shadow-cyan-500/10">
                🏆
              </div>

              <h3 className="relative mt-6 text-xl font-black text-white">
                No tournaments available
              </h3>

              <p className="relative mx-auto mt-3 max-w-md text-sm leading-7 text-slate-400">
                No tournaments are open right now. Check back soon for upcoming competitions.
              </p>

            </div>

          )}

        </section>

        {/* SEARCH-FRIENDLY PLAYER FAQs */}
        <section aria-labelledby="homepage-faq-heading" className="relative mt-20 pb-12">
          <div className="mb-8">
            <p className="text-xs font-black tracking-[0.3em] text-cyan-300">PLAYER QUESTIONS</p>
            <h2 id="homepage-faq-heading" className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Online esports tournaments — FAQs
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
              Quick answers about finding events, registering, tracking a team and viewing published results on ARENAGG.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {homepageFaqs.map(({ question, answer }) => (
              <article key={question} className="arena-premium-card rounded-2xl border border-blue-300/15 bg-gradient-to-br from-[#101d35]/90 to-[#080f20]/90 p-5 shadow-lg shadow-blue-950/20 backdrop-blur-xl">
                <h3 className="text-base font-extrabold text-white">{question}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">{answer}</p>
              </article>
            ))}
          </div>
          <nav aria-label="Explore ARENAGG" className="mt-6 flex flex-wrap gap-3">
            <Link href="/tournaments" className="arena-glass-button arena-glass-secondary rounded-xl">Browse tournaments</Link>
            <Link href="/guides" className="arena-glass-button arena-glass-secondary rounded-xl">Player guides</Link>
            <Link href="/results" className="arena-glass-button arena-glass-secondary rounded-xl">View results</Link>
            <Link href="/about" className="arena-glass-button arena-glass-secondary rounded-xl">About ARENAGG</Link>
            <Link href="/contact" className="arena-glass-button arena-glass-secondary rounded-xl">Contact</Link>
          </nav>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(homepageFaqStructuredData).replace(/</g, "\\u003c"),
          }}
        />

      </div>
    </main>
  );
}
