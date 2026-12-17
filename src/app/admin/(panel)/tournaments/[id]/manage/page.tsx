import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAdmin } from '@/lib/auth';
import ManagePanel from '@/components/ManagePanel';
export default async function Manage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = (await getAdmin())!;
  const { data: t } = await a.sb.from('tournaments').select('id,title,status').eq('id', id).maybeSingle();
  if (!t) notFound();
  const [matchesResult, teamsResult, roundResultsResult, prizeTiersResult, prizeAwardsResult] = await Promise.all([
    a.sb.from('matches').select('*').eq('tournament_id', t.id).order('match_no'),
    a.sb.from('registrations').select('id,team_name').eq('tournament_id', t.id).eq('status', 'approved').order('team_name'),
    a.sb.from('tournament_round_results').select('*').eq('tournament_id', t.id),
    a.sb.from('tournament_prize_tiers').select('*').eq('tournament_id', t.id).order('sort_order'),
    a.sb.from('tournament_prize_awards').select('*').eq('tournament_id', t.id),
  ]);
  const featureSchemaReady = !roundResultsResult.error && !prizeTiersResult.error && !prizeAwardsResult.error;
  return (<div><Link href="/admin" className="text-sm text-muted">← Dashboard</Link><h1 className="mb-5 mt-1 text-3xl">Matches &amp; results · {t.title}</h1>
    <ManagePanel tid={t.id} matches={matchesResult.data ?? []} teams={teamsResult.data ?? []} roundResults={roundResultsResult.data ?? []} prizeTiers={prizeTiersResult.data ?? []} prizeAwards={prizeAwardsResult.data ?? []} tournamentStatus={t.status} featureSchemaReady={featureSchemaReady} /></div>);
}
