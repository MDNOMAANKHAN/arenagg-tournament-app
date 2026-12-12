import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedTeamResults, rankTeams } from "@/lib/public-rankings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Esports Team Leaderboards & Rankings in India | ARENAGG",
  description: "Explore team leaderboards for Free Fire MAX, BGMI and Valorant using published results from completed ARENAGG community tournaments.",
  keywords: ["esports team leaderboard India", "Free Fire MAX team rankings", "BGMI team leaderboard", "Valorant team rankings India", "community esports standings", "published tournament points", "gaming team performance India"],
  alternates: { canonical: "/leaderboards" },
  openGraph: { type: "website", url: "/leaderboards", title: "Esports Team Leaderboards | ARENAGG", description: "Compare team wins, podiums and points from published ARENAGG tournament results." },
};

const games = [{ slug: "", label: "All games" }, { slug: "free-fire-max", label: "Free Fire MAX" }, { slug: "bgmi", label: "BGMI" }, { slug: "valorant", label: "Valorant" }];

type Props = { searchParams: Promise<{ game?: string }> };

export default async function LeaderboardsPage({ searchParams }: Props) {
  const { game: requestedGame } = await searchParams;
  const game = games.some((item) => item.slug && item.slug === requestedGame) ? requestedGame : "";
  const { results, unavailable } = await getPublishedTeamResults();
  const rankings = rankTeams(results, game);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "ARENAGG Esports Team Leaderboards",
    url: "https://arenagg.live/leaderboards",
    description: "Team rankings calculated from published results of completed ARENAGG community tournaments.",
    mainEntity: { "@type": "ItemList", itemListElement: rankings.slice(0, 50).map((team, index) => ({ "@type": "ListItem", position: index + 1, name: team.team_name, description: `${team.game_name}: ${team.points} published points across ${team.tournaments_played} completed events.`, url: `https://arenagg.live/teams/${encodeURIComponent(team.team_name)}` })) },
  };

  return <main className="arena-page min-h-screen px-4 py-10 sm:px-8"><div className="mx-auto max-w-6xl">
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-400"><Link href="/" className="hover:text-cyan-300">Home</Link> / Leaderboards</nav>
    <header className="arena-premium-card rounded-3xl border border-blue-300/15 bg-[#0b1424]/80 p-7 sm:p-10">
      <p className="text-xs font-black tracking-[0.25em] text-cyan-300">PUBLISHED COMPETITION DATA</p>
      <h1 className="mt-4 text-3xl font-black text-white sm:text-5xl">Esports Team Leaderboards</h1>
      <p className="mt-5 max-w-3xl leading-8 text-slate-300">Compare team performance using published results from completed ARENAGG tournaments. Rankings are separated by game when a game filter is selected and are based only on public, published standings—not registrations, predictions or unverified scores.</p>
      <p className="mt-3 text-xs leading-6 text-slate-500">Method: total published points, then wins, podium finishes and best placement. This is an ARENAGG community ranking, not an official game-publisher ranking.</p>
    </header>
    <nav aria-label="Filter leaderboards by game" className="my-7 flex flex-wrap gap-2">{games.map((item) => <Link key={item.slug || "all"} href={item.slug ? `/leaderboards?game=${item.slug}` : "/leaderboards"} aria-current={game === item.slug ? "page" : undefined} className={`rounded-xl border px-4 py-2.5 text-sm font-bold ${game === item.slug ? "border-cyan-300/40 bg-cyan-300/10 text-cyan-200" : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-300/30"}`}>{item.label}</Link>)}</nav>
    {unavailable ? <section className="rounded-2xl border border-amber-300/20 bg-amber-300/5 p-7 text-center"><h2 className="text-xl font-bold text-white">Rankings are temporarily unavailable</h2><p className="mt-2 text-sm text-slate-400">Published competition data could not be loaded. Please try again later.</p></section> : rankings.length === 0 ? <section className="rounded-2xl border border-blue-300/15 bg-[#0b1424]/80 p-10 text-center"><h2 className="text-xl font-bold text-white">No published team rankings yet</h2><p className="mt-3 text-sm leading-7 text-slate-400">Team standings will appear after completed tournaments have verified results published by the organiser. No sample scores or placeholder rankings are displayed.</p><Link href="/tournaments" className="mt-5 inline-flex font-bold text-cyan-300">Explore tournaments →</Link></section> : <div className="overflow-hidden rounded-2xl border border-blue-300/15 bg-[#0b1424]/80"><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><caption className="sr-only">Team rankings based on published tournament results</caption><thead className="bg-white/[0.04] text-xs uppercase tracking-wider text-slate-400"><tr><th className="px-4 py-4">Rank</th><th className="px-4 py-4">Team</th><th className="px-4 py-4">Game</th><th className="px-4 py-4 text-right">Events</th><th className="px-4 py-4 text-right">Wins</th><th className="px-4 py-4 text-right">Podiums</th><th className="px-4 py-4 text-right">Points</th></tr></thead><tbody>{rankings.map((team,index)=><tr key={`${team.game_slug}-${team.team_name}`} className="border-t border-white/[0.07]"><td className="px-4 py-4 font-black text-cyan-200">#{index+1}</td><td className="px-4 py-4 font-bold text-white"><Link href={`/teams/${encodeURIComponent(team.team_name)}`} className="hover:text-cyan-300">{team.team_name}</Link></td><td className="px-4 py-4 text-slate-300">{team.game_name}</td><td className="px-4 py-4 text-right tabular-nums text-slate-300">{team.tournaments_played}</td><td className="px-4 py-4 text-right tabular-nums text-slate-300">{team.wins}</td><td className="px-4 py-4 text-right tabular-nums text-slate-300">{team.podiums}</td><td className="px-4 py-4 text-right font-black tabular-nums text-cyan-200">{team.points}</td></tr>)}</tbody></table></div></div>}
    <p className="mt-7 text-sm leading-7 text-slate-400">Want to see the source event for a team result? Browse the <Link href="/results" className="font-semibold text-cyan-300">published tournament results</Link> or read our <Link href="/news/how-arenagg-published-results-and-team-rankings-work" className="font-semibold text-cyan-300">ranking methodology guide</Link>.</p>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
  </div></main>;
}
