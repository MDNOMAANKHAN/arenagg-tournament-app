import type { Metadata } from "next";
import Link from "next/link";

const guides = {
  "free-fire-max": {
    game: "Free Fire MAX",
    officialUrl: "https://ff.garena.com/?lang=en&region=IND",
    officialLabel: "Garena Free Fire official website",
    title: "Free Fire MAX Tournaments in India: Player Guide",
    description: "Check Free Fire MAX tournament formats, squad requirements, registration details and match-day preparation in India.",
    intro: "Community tournaments give Free Fire MAX players a structured way to compete with a squad. Event formats, eligibility, room details and entry requirements can differ, so always use the live event listing as the final source of truth.",
    sections: [
      ["How to find a suitable tournament", "Start with the ARENAGG tournament listing and check that the event is specifically for Free Fire MAX. Read the event title, format, team size, schedule, eligibility and current registration status before making plans."],
      ["Check squad and player requirements", "Confirm how many players are allowed, whether substitutes are permitted and which in-game names or player identifiers are requested. Make sure every teammate can attend at the published time."],
      ["Understand registration and fees", "Read the full event instructions before registering. If an entry fee applies, verify the amount and payment instructions on that specific event page. Never rely on an old poster or a message from an unofficial account."],
      ["Prepare for match day", "Agree on roles and communication with your squad, check your network and device, keep the tournament rules available and follow only the organiser's official room and match instructions."],
      ["After the competition", "Check the official results page for standings once the organiser publishes them. If you need help with an existing entry, use the site's registration tracking instructions and official contact channel."]
    ],
    faqs: [
      ["Where can I find Free Fire MAX tournaments?", "Browse the ARENAGG tournaments page and check the game, schedule, format and registration status shown for each live event."],
      ["Are all Free Fire MAX tournaments free?", "No fixed fee applies to every event. Entry fees, if any, are stated on the individual tournament listing."],
      ["Do I need a player account?", "Follow the current registration instructions on the event page. ARENAGG's public registration information states that a player account is not required."]
    ]
  },
  "bgmi": {
    game: "BGMI",
    officialUrl: "https://www.battlegroundsmobileindia.com/en/",
    officialLabel: "BATTLEGROUNDS MOBILE INDIA official website",
    title: "BGMI Tournaments in India: Registration and Team Guide",
    description: "Check BGMI tournament team rules, schedules, registration steps and match-day preparation in India.",
    intro: "BGMI community competitions can use different team sizes, match structures and eligibility rules. Before committing to an event, read its current details carefully and make sure the whole roster understands the organiser's instructions.",
    sections: [
      ["Find the right BGMI event", "Use the ARENAGG tournament listing to identify events marked for BGMI. Compare the published date, start time, team format, registration status and event rules rather than assuming every competition follows the same format."],
      ["Confirm roster rules", "Check the required number of players, substitute policy and the in-game details requested during registration. Share the exact event rules with every teammate so the roster is ready before the deadline."],
      ["Review payment instructions", "Entry fees and payment methods can vary by tournament. Confirm the current amount and official payment instructions on the specific event page. Do not send money to personal accounts shared by unknown players."],
      ["Prepare your team", "Choose roles, agree on communication, check device and network readiness and ensure all players can join at the scheduled time. Follow the event organiser's rules for room access and match conduct."],
      ["Check results and updates", "Published standings appear on the ARENAGG Results page when available. Use the official tracking route for registration updates and contact ARENAGG through its published support details if you need assistance."]
    ],
    faqs: [
      ["How do I find BGMI tournaments in India?", "Open the ARENAGG tournaments listing and review events marked for BGMI, including their current dates, formats and registration status."],
      ["What team size is required?", "Team size is event-specific. Always follow the roster requirements on the individual tournament page."],
      ["Where are BGMI results published?", "Check the ARENAGG Results page for standings after the organiser publishes them."]
    ]
  },
  "valorant": {
    game: "Valorant",
    officialUrl: "https://playvalorant.com/en-us/",
    officialLabel: "VALORANT official website",
    title: "Valorant Community Tournaments in India: Team Guide",
    description: "Check Valorant tournament team eligibility, event rules, registration and match preparation in India.",
    intro: "Valorant community events may differ in team format, eligibility, match settings and scheduling. Use each event's published rules as the authority and confirm that every player on your roster can meet the requirements.",
    sections: [
      ["Discover current events", "Browse the ARENAGG tournament listing and look for events specifically marked for Valorant. Check the event date, time, registration status, format and organiser's rules before joining."],
      ["Review roster and eligibility rules", "Confirm the required roster size, substitute rules, player eligibility and any account or region requirements stated by the organiser. Do not assume rules from another competition apply."],
      ["Understand fees and registration", "Read the complete event instructions and confirm any entry fee directly on the live tournament page. Use only the official registration and payment instructions published there."],
      ["Prepare for competition", "Agree on roles, communication and availability with your teammates. Check your game client, network and peripherals ahead of time, and review the organiser's match conduct and scheduling rules."],
      ["Follow event outcomes", "Use the ARENAGG Results page for published standings. For registration-related questions, use the official tracking and contact information on the website."]
    ],
    faqs: [
      ["Does ARENAGG list Valorant tournaments?", "ARENAGG supports community tournament listings for Valorant when events are published. Check the live listing for current availability."],
      ["Are all Valorant events the same format?", "No. Team size, match format, eligibility and rules are set by each individual organiser and event."],
      ["Where can I check published results?", "Published event standings are shown on the ARENAGG Results page."]
    ]
  }
} as const;

type Slug = keyof typeof guides;

export function generateStaticParams() {
  return Object.keys(guides).map((game) => ({ game }));
}

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }): Promise<Metadata> {
  const { game } = await params;
  if (!(game in guides)) return { title: "Gaming Tournament Guides" };
  const guide = guides[game as Slug];
  return {
    title: `${guide.game} Tournaments in India | ARENAGG`,
    description: guide.description,
    keywords: [
      `${guide.game} tournaments India`,
      `${guide.game} online tournaments`,
      `${guide.game} tournament registration`,
      `${guide.game} team requirements`,
      `${guide.game} esports community India`,
      "online esports tournaments India",
      "community gaming competitions",
    ],
    alternates: { canonical: `/guides/${game}` },
    openGraph: { type: "article", title: guide.title, description: guide.description, url: `/guides/${game}` },
    twitter: { card: "summary_large_image", title: guide.title, description: guide.description },
  };
}

export default async function GameGuidePage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  if (!(game in guides)) return <main className="wrap py-16"><h1 className="text-3xl font-black">Guide not found</h1><Link href="/guides" className="mt-5 inline-block text-cyan-300">Browse all guides</Link></main>;
  const guide = guides[game as Slug];
  const url = `https://arenagg.live/guides/${game}`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    mainEntityOfPage: url,
    author: { "@type": "Organization", name: "ARENAGG Editorial Team", url: "https://arenagg.live/author/arenagg-editorial-team" },
    publisher: { "@type": "Organization", name: "ARENAGG", url: "https://arenagg.live" },
    dateModified: "2026-12-09",
    inLanguage: "en-IN"
  };
  return <main className="arena-page min-h-screen px-4 py-12 sm:px-8">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    <article className="mx-auto max-w-4xl">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-400"><Link href="/">Home</Link> / <Link href="/guides">Guides</Link> / <span>{guide.game}</span></nav>
      <header className="arena-premium-card rounded-3xl border border-blue-300/15 bg-[#0b1424]/80 p-7 sm:p-10">
        <p className="text-xs font-black tracking-[0.25em] text-cyan-300">ARENAGG PLAYER GUIDE</p>
        <h1 className="mt-4 text-3xl font-black text-white sm:text-5xl">{guide.title}</h1>
        <p className="mt-5 text-base leading-8 text-slate-300">{guide.intro}</p>\n        <p className="mt-3 text-xs text-slate-400">Published by ARENAGG Editorial Team · Updated 9 December 2026</p>
      </header>
      <div className="mt-8 space-y-6">
        {guide.sections.map(([heading, body]) => <section key={heading} className="arena-premium-card rounded-2xl border border-blue-300/10 bg-[#0b1424]/70 p-6 sm:p-8"><h2 className="text-xl font-extrabold text-white">{heading}</h2><p className="mt-3 leading-8 text-slate-300">{body}</p></section>)}
      </div>
      <section className="mt-8 rounded-2xl border border-blue-300/15 bg-[#0b1424]/80 p-6">
        <h2 className="text-xl font-black text-white">Official game information</h2>
        <p className="mt-2 leading-7 text-slate-300">Check the game's official website for current announcements and game information. These links are provided as references; ARENAGG is an independent community platform and is not endorsed by the publisher.</p>
        <a href={guide.officialUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex font-bold text-cyan-300">{guide.officialLabel} ↗</a>
      </section>
      <section className="mt-8 rounded-2xl border border-cyan-300/20 bg-cyan-400/[0.05] p-6">
        <h2 className="text-xl font-black text-white">Explore live ARENAGG tournaments</h2>
        <p className="mt-2 leading-7 text-slate-300">Event availability, dates, fees and registration status can change. Always confirm the current details on the live listing.</p>
        <Link href="/tournaments" className="arena-glass-button mt-5 inline-flex">Browse tournaments →</Link>
      </section>
      <section className="mt-10">
        <h2 className="text-2xl font-black text-white">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">{guide.faqs.map(([q, a]) => <div key={q} className="rounded-xl border border-blue-300/10 p-5"><h3 className="font-bold text-white">{q}</h3><p className="mt-2 leading-7 text-slate-300">{a}</p></div>)}</div>
      </section>
      <p className="mt-8 text-sm text-slate-400">Related: <Link className="text-cyan-300" href="/about">About ARENAGG</Link> · <Link className="text-cyan-300" href="/results">Published results</Link> · <Link className="text-cyan-300" href="/contact">Contact</Link></p>
    </article>
  </main>;
}
