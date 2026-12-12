import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Esports Tournament Guides | ARENAGG",
  description: "Practical India-focused guides for Free Fire MAX, BGMI and Valorant tournaments, including squad and team requirements, registration steps, event rules, entry-fee checks and match-day preparation.",
  keywords: ["Free Fire MAX tournament guide", "BGMI tournament guide India", "Valorant tournament guide", "esports player guide India", "gaming tournament registration guide", "Free Fire MAX squad requirements", "BGMI team rules", "Valorant team eligibility", "community esports tournaments India", "online gaming competitions India"],
  alternates: { canonical: "/guides" },
  openGraph: { type: "website", url: "/guides", title: "Esports Tournament Guides | ARENAGG", description: "Player guides for Free Fire MAX, BGMI and Valorant community tournaments in India." }
};

const items = [
  { href: "/guides/free-fire-max", title: "Free Fire MAX tournament guide", description: "Find events, check squad requirements, understand registration instructions and prepare for match day." },
  { href: "/guides/bgmi", title: "BGMI tournament guide", description: "Review event formats, roster rules, schedules, fees and published standings." },
  { href: "/guides/valorant", title: "Valorant tournament guide", description: "Understand team eligibility, event rules, registration and competition preparation." }
];

export default function GuidesPage() {
  return <main className="arena-page min-h-screen px-4 py-12 sm:px-8"><div className="mx-auto max-w-5xl">
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-400"><Link href="/">Home</Link> / Guides</nav>
    <header className="arena-premium-card rounded-3xl border border-blue-300/15 bg-[#0b1424]/80 p-7 sm:p-10">
      <p className="text-xs font-black tracking-[0.25em] text-cyan-300">PLAYER RESOURCES</p>
      <h1 className="mt-4 text-3xl font-black text-white sm:text-5xl">Esports Tournament Guides</h1>
      <p className="mt-5 max-w-3xl leading-8 text-slate-300">Straightforward information for players exploring community esports tournaments in India. Learn what to check before joining, how to prepare your team and where to find official event updates. Tournament-specific rules always take priority over general guidance.</p>
    </header>
    <div className="mt-8 grid gap-5 md:grid-cols-3">{items.map(item => <article key={item.href} className="arena-premium-card rounded-2xl border border-blue-300/15 bg-[#0b1424]/80 p-6"><h2 className="text-xl font-black text-white">{item.title}</h2><p className="mt-3 min-h-24 leading-7 text-slate-300">{item.description}</p><Link href={item.href} className="mt-5 inline-flex font-bold text-cyan-300">Read guide →</Link></article>)}</div>
    <section className="mt-8 rounded-2xl border border-blue-300/15 bg-[#0b1424]/80 p-6"><h2 className="text-xl font-black text-white">More esports resources</h2><p className="mt-3 text-sm leading-7 text-slate-300">Read the <Link className="font-semibold text-cyan-300" href="/news">ARENAGG news and editorial resources</Link>, compare <Link className="font-semibold text-cyan-300" href="/leaderboards">published team leaderboards</Link>, or explore <Link className="font-semibold text-cyan-300" href="/teams">teams with verified published results</Link>. Rankings and team pages appear only when completed-event results have been published.</p></section>
    <p className="mt-8 text-sm leading-7 text-slate-400">For current event availability, dates, formats and registration instructions, visit the <Link className="text-cyan-300" href="/tournaments">ARENAGG tournament listings</Link>. See <Link className="text-cyan-300" href="/results">published results</Link> when standings are available.</p>
  </div></main>;
}
