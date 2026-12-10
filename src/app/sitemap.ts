import type { MetadataRoute } from "next";
import { supabasePublicServer } from "@/lib/supabase/public-server";

const siteUrl = "https://arenagg.live";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/tournaments`, changeFrequency: "daily", priority: 0.9 },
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

  // CI builds may not have production Supabase credentials. Keep the public
  // static sitemap valid in that environment; enrich it when credentials exist.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return pages;
  }

  const sb = supabasePublicServer();
  const [teams, players, news, standings, results] = await Promise.all([
    sb.from("teams_public").select("slug,created_at").limit(500),
    sb.from("player_profiles_public").select("username,created_at").limit(1000),
    sb.from("announcements_public").select("slug,published_at").limit(500),
    sb.from("leaderboards_public").select("season_id").limit(1),
    sb.from("results_public").select("tournament_id").limit(1),
  ]);


  if (teams.data?.length) {
    pages.push({ url: `${siteUrl}/teams`, changeFrequency: "weekly", priority: 0.7 });
    for (const team of teams.data) pages.push({ url: `${siteUrl}/teams/${team.slug}`, lastModified: team.created_at, changeFrequency: "weekly", priority: 0.6 });
  }
  if (players.data?.length) {
    for (const player of players.data) pages.push({ url: `${siteUrl}/players/${player.username}`, lastModified: player.created_at, changeFrequency: "monthly", priority: 0.4 });
  }
  if (news.data?.length) pages.push({ url: `${siteUrl}/news`, changeFrequency: "daily", priority: 0.7 });
  if (standings.data?.length) pages.push({ url: `${siteUrl}/leaderboards`, changeFrequency: "daily", priority: 0.7 });
  if (results.data?.length) pages.push({ url: `${siteUrl}/results`, changeFrequency: "daily", priority: 0.7 });
  return pages;
}
