import type { MetadataRoute } from "next";
import { supabaseServer } from "@/lib/supabase/server";

const siteUrl = "https://arenagg.live";

export const dynamic = "force-dynamic";

// Public, useful landing pages only. Private admin, API, registration and
// Public tournament detail URLs are added from the public tournament view.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/tournaments`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/results`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/author/arenagg-editorial-team`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${siteUrl}/contact`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${siteUrl}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];

  // Add only public tournaments that are not drafts or cancelled.
  const { data } = await (await supabaseServer())
    .from("tournament_public")
    .select("id,status");

  const tournamentPages: MetadataRoute.Sitemap = (data ?? [])
    .filter((t) => t.status !== "draft" && t.status !== "cancelled")
    .map((t) => ({
      url: `${siteUrl}/tournaments/${t.id}`,
      changeFrequency: "daily",
      priority: 0.8,
    }));

  return [...staticPages, ...tournamentPages];
}
