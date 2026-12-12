import "server-only";
import { supabaseServer } from "@/lib/supabase/server";

export type PublishedTeamResult = {
  tournament_id: string;
  title: string;
  game_name: string;
  game_slug: string;
  team_name: string;
  placement: number;
  points: number;
  kills: number;
};

export type TeamRanking = {
  team_name: string;
  game_slug: string;
  game_name: string;
  tournaments_played: number;
  podiums: number;
  wins: number;
  points: number;
  kills: number;
  best_placement: number;
};

export function teamSlug(value: string) {
  const base = value
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 16777619);
  }
  return `${base || "team"}-${(hash >>> 0).toString(36)}`;
}

export async function getPublishedTeamResults(): Promise<{
  results: PublishedTeamResult[];
  unavailable: boolean;
}> {
  const sb = await supabaseServer();
  const { data: completed, error: completedError } = await sb
    .from("tournament_public")
    .select("id")
    .eq("status", "completed")
    .limit(500);

  if (completedError) return { results: [], unavailable: true };
  const ids = (completed ?? []).map((event) => event.id);
  if (!ids.length) return { results: [], unavailable: false };

  const results: PublishedTeamResult[] = [];
  const pageSize = 1000;
  for (let from = 0; from < 10000; from += pageSize) {
    const { data, error } = await sb
      .from("results_public")
      .select("tournament_id,title,game_name,game_slug,team_name,placement,points,kills")
      .in("tournament_id", ids)
      .order("placement", { ascending: true })
      .range(from, from + pageSize - 1);
    if (error) return { results: [], unavailable: true };
    const batch = (data ?? []) as PublishedTeamResult[];
    results.push(...batch);
    if (batch.length < pageSize) break;
  }

  return { results, unavailable: false };
}

export function rankTeams(results: PublishedTeamResult[], game?: string): TeamRanking[] {
  const filtered = game ? results.filter((row) => row.game_slug === game) : results;
  const grouped = new Map<string, TeamRanking & { events: Set<string> }>();

  for (const row of filtered) {
    const key = `${row.game_slug}::${row.team_name}`;
    const current = grouped.get(key) ?? {
      team_name: row.team_name,
      game_slug: row.game_slug,
      game_name: row.game_name,
      tournaments_played: 0,
      podiums: 0,
      wins: 0,
      points: 0,
      kills: 0,
      best_placement: Number.MAX_SAFE_INTEGER,
      events: new Set<string>(),
    };
    if (!current.events.has(row.tournament_id)) {
      current.events.add(row.tournament_id);
      current.tournaments_played += 1;
    }
    if (row.placement <= 3) current.podiums += 1;
    if (row.placement === 1) current.wins += 1;
    current.points += Number(row.points) || 0;
    current.kills += Number(row.kills) || 0;
    current.best_placement = Math.min(current.best_placement, row.placement);
    grouped.set(key, current);
  }

  return [...grouped.values()]
    .map(({ events: _events, ...team }) => team)
    .sort((a, b) => b.points - a.points || b.wins - a.wins || b.podiums - a.podiums || a.best_placement - b.best_placement || a.team_name.localeCompare(b.team_name));
}
