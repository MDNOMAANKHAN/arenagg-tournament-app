import type { MetadataRoute } from "next";
import { supabaseServer } from "@/lib/supabase/server";
import { getPublishedTeamResults, teamSlug } from "@/lib/public-rankings";

const siteUrl = "https://arenagg.live";
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/tournaments`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/news`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/news/how-to-choose-an-esports-tournament-in-india`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/news/how-arenagg-published-results-and-team-rankings-work`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/news/safe-esports-tournament-registration-checklist`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/guides`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/guides/free-fire-max`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/guides/bgmi`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/guides/valorant`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/faq`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/research`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/author/arenagg-editorial-team`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${siteUrl}/contact`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${siteUrl}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];

  const sb = await supabaseServer();
  const { data: events } = await sb
    .from("tournament_public")
    .select("id,status")
    .in("status", ["open", "closed", "live", "completed"])
    .limit(500);
  const { results } = await getPublishedTeamResults();
  const publishedResultEventIds = new Set(results.map((result) => result.tournament_id));
  const eventUrls: MetadataRoute.Sitemap = (events ?? [])
    .filter((event) => event.status !== "completed" || publishedResultEventIds.has(event.id))
    .map((event) => ({
      url: `${siteUrl}/tournaments/${event.id}`,
      changeFrequency: "daily",
      priority: 0.8,
    }));
  const teamNames = new Map<string, { game: string; name: string }>();
  for (const result of results) {
    teamNames.set(`${result.game_slug}::${teamSlug(result.team_name)}`, { game: result.game_slug, name: result.team_name });
  }
  const rankingUrls: MetadataRoute.Sitemap = results.length ? [
    { url: `${siteUrl}/leaderboards`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteUrl}/teams`, changeFrequency: "weekly", priority: 0.7 },
    ...[...teamNames.entries()].map(([key, team]) => ({
      url: `${siteUrl}/teams/${team.game}/${teamSlug(team.name)}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    { url: `${siteUrl}/results`, changeFrequency: "weekly", priority: 0.7 },
  ] : [];

  return [...base, ...eventUrls, ...rankingUrls];
}
