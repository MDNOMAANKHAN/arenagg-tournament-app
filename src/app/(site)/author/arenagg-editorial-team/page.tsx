import type { Metadata } from "next";
import Link from "next/link";

const siteUrl = "https://arenagg.live";
const authorUrl = `${siteUrl}/author/arenagg-editorial-team`;

export const metadata: Metadata = {
  title: "ARENAGG Editorial Team | Author & Publisher",
  description:
    "Meet the ARENAGG Editorial Team, the publisher of tournament guides, esports updates and player information for the ARENAGG community.",
  alternates: { canonical: "/author/arenagg-editorial-team" },
  openGraph: {
    type: "profile",
    url: authorUrl,
    title: "ARENAGG Editorial Team | Author & Publisher",
    description:
      "Editorial information and publishing standards for content published by ARENAGG.",
  },
};

const authorStructuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${authorUrl}#organization`,
  name: "ARENAGG Editorial Team",
  url: authorUrl,
  description:
    "The publishing team responsible for ARENAGG's tournament information, player guides and community esports updates.",
  parentOrganization: {
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: "ARENAGG",
    url: siteUrl,
  },
  knowsAbout: [
    "Community esports tournaments",
    "Free Fire MAX",
    "BGMI",
    "Valorant",
    "Tournament registration and player guides",
  ],
};

export default function AuthorPage() {
  return (
    <main className="arena-page relative min-h-screen overflow-hidden px-4 py-10 sm:px-8 sm:py-14">
      <div className="relative z-10 mx-auto max-w-4xl">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-400">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="transition hover:text-cyan-300">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li><Link href="/about" className="transition hover:text-cyan-300">About</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-cyan-200">Editorial Team</li>
          </ol>
        </nav>

        <section className="arena-premium-card rounded-3xl border border-blue-300/15 bg-[#0b1424]/80 p-7 shadow-xl shadow-blue-950/20 backdrop-blur-xl sm:p-12">
          <p className="text-xs font-black tracking-[0.3em] text-cyan-300">AUTHOR & PUBLISHER</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl">
            ARENAGG <span className="arena-gradient-text">Editorial Team</span>
          </h1>
          <p className="mt-5 text-lg font-bold text-blue-100">
            Clear information for the competitive gaming community.
          </p>
          <p className="mt-5 text-sm leading-8 text-slate-300 sm:text-base">
            The ARENAGG Editorial Team publishes and maintains information about
            community esports tournaments, tournament announcements, player
            guides, participation instructions and published competition
            results. Our content helps players understand event formats,
            eligibility, schedules, registration steps and the rules provided
            by each tournament organiser.
          </p>
          <p className="mt-4 text-sm leading-8 text-slate-300 sm:text-base">
            Our coverage focuses on community competitions for Free Fire MAX,
            BGMI and Valorant. Event availability and details can change, so
            players should always check the live tournament listing and its
            official rules before registering or making a payment.
          </p>

          <section className="mt-8 rounded-2xl border border-cyan-300/15 bg-cyan-400/[0.04] p-6">
            <h2 className="text-lg font-extrabold text-white">How our content is maintained</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-300">
              <li>Live event details are checked against the current tournament listing and organiser-published rules.</li>
              <li>General player guidance is kept separate from event-specific requirements, fees and schedules.</li>
              <li>Published standings are shown only after the organiser has reviewed and released the results.</li>
              <li>When a rule, schedule or published fact changes, the relevant page should be corrected rather than silently relying on an old announcement.</li>
              <li>Corrections and privacy concerns can be sent through the official contact page.</li>
            </ul>
            <p className="mt-4 text-sm leading-7 text-slate-400">The Editorial Team is the platform publisher, not a claim of individual professional certification or publisher affiliation. Game-specific information should always be checked against the relevant game's official website and the rules of the individual event.</p>
          </section>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-blue-300/15 bg-[#101d35]/80 p-5">
              <h2 className="font-extrabold text-white">Editorial focus</h2>
              <p className="mt-2 text-sm leading-7 text-slate-400">
                Esports tournaments, game-specific community events, player
                information, registration guidance and results.
              </p>
            </div>
            <div className="rounded-2xl border border-blue-300/15 bg-[#101d35]/80 p-5">
              <h2 className="font-extrabold text-white">Publisher</h2>
              <p className="mt-2 text-sm leading-7 text-slate-400">
                ARENAGG — an independent community esports platform in India.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/tournaments" className="arena-glass-button">Browse tournaments <span aria-hidden="true">→</span></Link>
            <Link href="/about" className="arena-glass-button arena-glass-secondary">About ARENAGG</Link>
            <Link href="/contact" className="arena-glass-button arena-glass-secondary">Contact the team</Link>
          </div>
        </section>

        <p className="mt-6 text-xs leading-6 text-slate-500">
          ARENAGG is an independent community platform and is not affiliated
          with or endorsed by the publishers of the games featured.
        </p>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(authorStructuredData).replace(/</g, "\\u003c"),
        }}
      />
    </main>
  );
}
