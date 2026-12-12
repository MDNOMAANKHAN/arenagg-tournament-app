import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedTeamResults, teamSlug } from "@/lib/public-rankings";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ game: string; team: string }> };

async function findTeam(game: string, slug: string) {
  const { results, unavailable } = await getPublishedTeamResults();
  const matches = [...new Set(results.filter((row) => row.game_slug === game).map((row) => row.team_name).filter((name) => teamSlug(name) === slug))];
  return { results, unavailable, name: matches.length === 1 ? matches[0] : null };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { game, team: slug } = await params;
  const { results, name } = await findTeam(game, slug);
  if (!name) return { title: "Team profile not found | ARENAGG", robots: { index: false, follow: true } };
  const rows = results.filter((row) => row.game_slug === game && row.team_name === name);
  return {
    title: `${name} – ${rows[0].game_name} Esports Team | ARENAGG`,
    description: `Explore ${name}'s published ${rows[0].game_name} tournament placements, points and match results from completed ARENAGG community competitions.`,
    alternates: { canonical: `/teams/${game}/${slug}` },
    robots: { index: true, follow: true },
    openGraph: { type: "profile", url: `/teams/${game}/${slug}`, title: `${name} | ARENAGG Team Profile`, description: `Published ${rows[0].game_name} tournament results and team performance for ${name}.` },
    twitter: { card: "summary_large_image", title: `${name} | ARENAGG Team Profile`, description: `Published ${rows[0].game_name} tournament results and team performance for ${name}.` },
  };
}

export default async function TeamProfilePage({ params }: Props) {
  const { game, team: slug } = await params;
  const { results, unavailable, name } = await findTeam(game, slug);
  if (unavailable) return <main className="arena-page min-h-screen px-4 py-12"><div className="mx-auto max-w-4xl rounded-2xl border border-amber-300/20 p-8 text-center text-amber-100">Team results are temporarily unavailable. Please try again later.</div></main>;
  if (!name) notFound();
  const rows = results.filter((row) => row.game_slug === game && row.team_name === name);
  const points = rows.reduce((sum, row) => sum + row.points, 0);
  const wins = rows.filter((row) => row.placement === 1).length;
  const podiums = rows.filter((row) => row.placement <= 3).length;
  const gameName = rows[0].game_name;
  const structuredData = { "@context": "https://schema.org", "@type": "SportsTeam", name, sport: gameName, url: `https://arenagg.live/teams/${game}/${slug}`, description: `Public ${gameName} team profile based on ${rows.length} published tournament result entries on ARENAGG.` };
  return <main className="arena-page min-h-screen px-4 py-10 sm:px-8"><div className="mx-auto max-w-5xl"><nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-400"><Link href="/" className="hover:text-cyan-300">Home</Link> / <Link href="/teams" className="hover:text-cyan-300">Teams</Link> / {name}</nav><header className="arena-premium-card rounded-3xl border border-blue-300/15 bg-[#0b1424]/80 p-7 sm:p-10"><p className="text-xs font-black tracking-[0.25em] text-cyan-300">PUBLIC TEAM PROFILE</p><h1 className="mt-4 break-words text-3xl font-black text-white sm:text-5xl">{name}</h1><p className="mt-3 text-sm text-slate-400">{gameName}</p><div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4"><div className="rounded-xl border border-white/10 p-4"><p className="text-xs text-slate-400">Published events</p><p className="mt-2 text-2xl font-black text-white">{new Set(rows.map((row) => row.tournament_id)).size}</p></div><div className="rounded-xl border border-white/10 p-4"><p className="text-xs text-slate-400">Wins</p><p className="mt-2 text-2xl font-black text-white">{wins}</p></div><div className="rounded-xl border border-white/10 p-4"><p className="text-xs text-slate-400">Podiums</p><p className="mt-2 text-2xl font-black text-white">{podiums}</p></div><div className="rounded-xl border border-white/10 p-4"><p className="text-xs text-slate-400">Points</p><p className="mt-2 text-2xl font-black text-cyan-200">{points}</p></div></div><p className="mt-5 text-xs leading-6 text-slate-500">Statistics are calculated only from published results for completed tournaments. Private registration contacts and unverified player details are not shown.</p></header><section className="mt-8 rounded-2xl border border-blue-300/15 bg-[#0b1424]/80 p-6"><h2 className="text-xl font-black text-white">Published tournament history</h2><div className="mt-5 space-y-3">{rows.map((row, index) => <article key={`${row.tournament_id}-${index}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] p-4"><div><p className="font-bold text-white">{row.title}</p><p className="mt-1 text-xs text-slate-400">{row.game_name}</p></div><div className="text-right"><p className="font-black text-cyan-200">#{row.placement}</p><p className="mt-1 text-xs text-slate-400">{row.points} points · {row.kills} kills</p></div></article>)}</div></section><p className="mt-7 text-sm text-slate-400">Explore <Link href="/leaderboards" className="font-semibold text-cyan-300">team rankings</Link> and <Link href="/results" className="font-semibold text-cyan-300">all published tournament results</Link>.</p></div><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} /></main>;
}
