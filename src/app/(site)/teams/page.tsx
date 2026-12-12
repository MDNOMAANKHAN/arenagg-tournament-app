import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedTeamResults, rankTeams, teamSlug } from "@/lib/public-rankings";

export const dynamic = "force-dynamic";

const baseMetadata: Metadata = {
  title: "Esports Teams & Verified Team Profiles in India | ARENAGG",
  description: "Discover teams with published Free Fire MAX, BGMI and Valorant tournament results on ARENAGG. Explore verified event placements and team performance.",
  keywords: ["esports teams India", "Free Fire MAX teams", "BGMI gaming teams", "Valorant teams India", "esports team profiles", "verified tournament team results", "community gaming teams"],
  alternates: { canonical: "/teams" },
  openGraph: { type: "website", url: "/teams", title: "Esports Teams | ARENAGG", description: "Explore public team profiles built from published ARENAGG tournament results." },
  twitter: { card: "summary_large_image", title: "Esports Teams | ARENAGG", description: "Explore public team profiles built from published ARENAGG tournament results." },
};

export async function generateMetadata(): Promise<Metadata> {
  const { results, unavailable } = await getPublishedTeamResults();
  return { ...baseMetadata, robots: { index: !unavailable && results.length > 0, follow: true } };
}

export default async function TeamsPage() {
  const { results, unavailable } = await getPublishedTeamResults();
  const teams = rankTeams(results);
  const unique = new Map<string, typeof teams[number]>();
  for (const team of teams) {
    const key = `${team.game_slug}::${teamSlug(team.team_name)}`;
    if (!unique.has(key)) unique.set(key, team);
  }
  const entries = [...unique.values()];
  return <main className="arena-page min-h-screen px-4 py-10 sm:px-8"><div className="mx-auto max-w-6xl">
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-400"><Link href="/" className="hover:text-cyan-300">Home</Link> / Teams</nav>
    <header className="arena-premium-card rounded-3xl border border-blue-300/15 bg-[#0b1424]/80 p-7 sm:p-10"><p className="text-xs font-black tracking-[0.25em] text-cyan-300">COMMUNITY TEAMS</p><h1 className="mt-4 text-3xl font-black text-white sm:text-5xl">Esports Teams & Team Profiles</h1><p className="mt-5 max-w-3xl leading-8 text-slate-300">Explore teams that have appeared in completed ARENAGG competitions with published results. Public profiles show verified tournament performance only; private registration contacts and unapproved roster information are not displayed.</p></header>
    {unavailable ? <p role="status" className="mt-8 rounded-2xl border border-amber-300/20 p-6 text-amber-100">Team records are temporarily unavailable. Please try again later.</p> : entries.length === 0 ? <section className="mt-8 rounded-2xl border border-blue-300/15 bg-[#0b1424]/80 p-10 text-center"><h2 className="text-xl font-bold text-white">No public team profiles yet</h2><p className="mt-3 text-sm leading-7 text-slate-400">Team profiles are created from published results after completed tournaments. No empty profiles or invented team information is shown.</p><Link href="/tournaments" className="mt-5 inline-flex font-bold text-cyan-300">Browse tournaments →</Link></section> : <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{entries.map(team=><article key={`${team.game_slug}-${team.team_name}`} className="rounded-2xl border border-blue-300/15 bg-[#0b1424]/80 p-6"><p className="text-xs font-black uppercase tracking-wider text-cyan-300">{team.game_name}</p><h2 className="mt-3 text-xl font-black text-white">{team.team_name}</h2><p className="mt-3 text-sm text-slate-400">{team.tournaments_played} completed event{team.tournaments_played===1?"":"s"} · {team.wins} win{team.wins===1?"":"s"} · {team.podiums} podium{team.podiums===1?"":"s"}</p><p className="mt-2 text-sm font-bold text-cyan-200">{team.points} published points</p><Link href={`/teams/${team.game_slug}/${teamSlug(team.team_name)}`} className="mt-5 inline-flex font-bold text-cyan-300">View team profile →</Link></article>)}</div>}
    <p className="mt-7 text-sm text-slate-400">See overall performance on the <Link href="/leaderboards" className="font-semibold text-cyan-300">esports team leaderboards</Link>.</p>
  </div></main>;
}
