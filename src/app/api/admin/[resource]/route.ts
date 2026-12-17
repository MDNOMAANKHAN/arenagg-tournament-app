import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdmin } from '@/lib/auth';
import { tournamentSchema, matchSchema, resultSchema, regStatusSchema } from '@/lib/validation';

const roundResultSchema = z.object({
  tournament_id: z.string().uuid(), match_id: z.string().uuid(),
  registration_id: z.string().uuid(), placement: z.number().int().positive().nullable().optional(),
  points: z.number().int().min(0), kills: z.number().int().min(0), published: z.boolean().default(false),
});
const prizeTierSchema = z.object({
  tournament_id: z.string().uuid(), label: z.string().trim().min(1).max(60),
  amount: z.number().min(0).max(100000000), sort_order: z.number().int().positive(),
});
const prizeAwardSchema = z.object({
  tournament_id: z.string().uuid(), registration_id: z.string().uuid(),
  award_label: z.string().trim().min(1).max(80), amount: z.number().min(0).max(100000000),
  payment_status: z.enum(['pending','processing','paid']).default('pending'),
  payment_reference: z.string().max(200).nullable().optional(), published: z.boolean().default(false),
});

type Cfg = { table: string; create?: z.ZodTypeAny; update?: z.ZodTypeAny; remove?: boolean; conflict?: string };
const R: Record<string, Cfg> = {
  tournaments: { table: 'tournaments', create: tournamentSchema, update: tournamentSchema.partial(), remove: true },
  registrations: { table: 'registrations', update: regStatusSchema },
  matches: { table: 'matches', create: matchSchema, update: matchSchema.partial(), remove: true },
  results: { table: 'tournament_results', create: resultSchema, conflict: 'tournament_id,registration_id', remove: true },
  round_results: { table: 'tournament_round_results', create: roundResultSchema, update: roundResultSchema.omit({ tournament_id: true }).partial(), conflict: 'match_id,registration_id', remove: true },
  prize_tiers: { table: 'tournament_prize_tiers', create: prizeTierSchema, update: prizeTierSchema.omit({ tournament_id: true }).partial(), conflict: 'tournament_id,sort_order', remove: true },
  prize_awards: { table: 'tournament_prize_awards', create: prizeAwardSchema, update: prizeAwardSchema.omit({ tournament_id: true, registration_id: true }).partial(), conflict: 'tournament_id,registration_id,award_label', remove: true },
};
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

async function handle(req: NextRequest, resource: string, op: 'create' | 'update' | 'remove') {
  // Admin mutations use cookie-based sessions, so fail closed if the browser
  // does not send an Origin header. This blocks cross-site form/fetch requests
  // from reaching state-changing endpoints.
  const origin = req.headers.get('origin');
  if (!origin) return bad('Forbidden', 403);
  try {
    if (new URL(origin).origin !== new URL(req.url).origin) {
      return bad('Forbidden', 403);
    }
  } catch {
    return bad('Forbidden', 403);
  }
  const admin = await getAdmin();                       // server-side permission check on every call
  if (!admin) return bad('Forbidden', 403);
  const cfg = R[resource];
  if (!cfg || (op === 'remove' ? !cfg.remove : !cfg[op])) return bad('Not allowed', 405);
  const uuid = z.string().uuid();

  if (op === 'remove') {
    const id = uuid.safeParse(req.nextUrl.searchParams.get('id'));
    if (!id.success) return bad('Invalid id');
    if (resource === 'round_results' && (p.data as Record<string, unknown>).published === true) {
    const { data: score } = await admin.sb.from('tournament_round_results').select('tournament_id').eq('id', pid.data).maybeSingle();
    if (!score) return bad('Round score not found.', 404);
    const { data: tournament } = await admin.sb.from('tournaments').select('status').eq('id', score.tournament_id).maybeSingle();
    if (tournament?.status !== 'completed') return bad('Complete the tournament before publishing round scores.', 409);
  }
  if (resource === 'prize_awards' && (p.data as Record<string, unknown>).published === true) {
    const { data: award } = await admin.sb.from('tournament_prize_awards').select('tournament_id').eq('id', pid.data).maybeSingle();
    if (!award) return bad('Prize award not found.', 404);
    const { data: tournament } = await admin.sb.from('tournaments').select('status').eq('id', award.tournament_id).maybeSingle();
    if (tournament?.status !== 'completed') return bad('Complete the tournament before publishing prize awards.', 409);
  }
  if (resource === 'tournaments') {
      const { data: tournament, error: lookupError } = await admin.sb
        .from('tournaments')
        .select('status')
        .eq('id', id.data)
        .maybeSingle();
      if (lookupError || !tournament) return bad('Tournament not found or could not be checked.', 404);
      if (tournament.status !== 'cancelled') return bad('Only cancelled tournaments can be removed.', 409);
    }
    const { data, error } = await admin.sb.from(cfg.table).delete().eq('id', id.data).select('id');
    if (error) { console.error('Admin delete failed', resource, error.message); return bad('Could not complete this action. Please try again.'); }
    return data?.length ? NextResponse.json({ ok: true }) : bad('Not found or not permitted', 404);
  }
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return bad('Invalid body');

  if (op === 'create') {
    const p = cfg.create!.safeParse(body);
    if (!p.success) return bad(p.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '), 422);
    if (resource === 'round_results') {
      const result = p.data as z.infer<typeof roundResultSchema>;
      const [{ data: match }, { data: registration }, { data: tournament }] = await Promise.all([
        admin.sb.from('matches').select('id').eq('id', result.match_id).eq('tournament_id', result.tournament_id).maybeSingle(),
        admin.sb.from('registrations').select('id').eq('id', result.registration_id).eq('tournament_id', result.tournament_id).eq('status', 'approved').maybeSingle(),
        admin.sb.from('tournaments').select('status').eq('id', result.tournament_id).maybeSingle(),
      ]);
      if (!match || !registration || !tournament) return bad('Choose a round and an approved team from this tournament.', 422);
      if (result.published && tournament.status !== 'completed') return bad('Complete the tournament before publishing round scores.', 409);
    }
    if (resource === 'prize_awards') {
      const award = p.data as z.infer<typeof prizeAwardSchema>;
      const [{ data: registration }, { data: tournament }] = await Promise.all([
        admin.sb.from('registrations').select('id').eq('id', award.registration_id).eq('tournament_id', award.tournament_id).eq('status', 'approved').maybeSingle(),
        admin.sb.from('tournaments').select('status').eq('id', award.tournament_id).maybeSingle(),
      ]);
      if (!registration || !tournament) return bad('Choose an approved team in this tournament.', 422);
      if (award.published && tournament.status !== 'completed') return bad('Complete the tournament before publishing prize awards.', 409);
    }
    if (resource === 'results') {
      const result = p.data as z.infer<typeof resultSchema>;
      const { data: registration, error: registrationError } = await admin.sb.from('registrations').select('id').eq('id', result.registration_id).eq('tournament_id', result.tournament_id).eq('status', 'approved').maybeSingle();
      if (registrationError || !registration) return bad('Results can only be recorded for an approved team in this tournament.', 422);
    }
    const parsedData = p.data as Record<string, unknown>;
    const row = resource === 'tournaments' ? { ...parsedData, created_by: admin.user.id } : parsedData;
    const q = cfg.conflict ? admin.sb.from(cfg.table).upsert(row, { onConflict: cfg.conflict }) : admin.sb.from(cfg.table).insert(row);
    const { data, error } = await q.select('id').single();
    if (error) {
      console.error('Admin create failed', resource, error.message);
      if (resource === 'tournaments' && error.code === '23514') {
        return bad('Tournament capacity was rejected by the database. Apply the latest Supabase tournament-capacity migration, then try again.', 422);
      }
      return bad('Could not save this item. Check the fields and try again.', 422);
    }
    return NextResponse.json({ id: data.id }, { status: 201 });
  }
  const { id, ...rest } = body as Record<string, unknown>;
  const pid = uuid.safeParse(id);
  const p = cfg.update!.safeParse(rest);
  if (!pid.success || !p.success) return bad('Invalid input', 422);
  if (resource === 'tournaments') {
    const { data: current, error: currentError } = await admin.sb.from('tournaments').select('game_id,team_size').eq('id', pid.data).maybeSingle();
    if (currentError || !current) return bad('Tournament not found or could not be checked.', 404);
    const { count, error: countError } = await admin.sb.from('registrations').select('id', { count: 'exact', head: true }).eq('tournament_id', pid.data).neq('status', 'rejected');
    if (countError) { console.error('Could not verify tournament registrations', countError.message); return bad('Could not verify current registrations. Please retry.'); }
    const activeCount = count ?? 0;
    const incoming = p.data as Partial<z.infer<typeof tournamentSchema>>;
    if (typeof incoming.max_teams === 'number' && incoming.max_teams < activeCount) return bad(`Maximum teams cannot be lower than the ${activeCount} existing active registrations.`, 422);
    if (activeCount > 0 && ((incoming.team_size !== undefined && incoming.team_size !== current.team_size) || (incoming.game_id !== undefined && incoming.game_id !== current.game_id))) {
      return bad('Game and team size cannot be changed after registrations exist. Create a new tournament instead.', 422);
    }
  }
  if (resource === 'matches' && Object.prototype.hasOwnProperty.call(rest, 'tournament_id')) return bad('A match cannot be moved to another tournament.', 422);
  const { data, error } = await admin.sb.from(cfg.table).update(p.data as Record<string, unknown>).eq('id', pid.data).select('id');
  if (error) { console.error('Admin update failed', resource, error.message); return bad('Could not update this item. Please try again.'); }
  return data?.length ? NextResponse.json({ ok: true }) : bad('Not found or not permitted', 404);
}
type Ctx = { params: Promise<{ resource: string }> };
export const POST = async (r: NextRequest, c: Ctx) => handle(r, (await c.params).resource, 'create');
export const PATCH = async (r: NextRequest, c: Ctx) => handle(r, (await c.params).resource, 'update');
export const DELETE = async (r: NextRequest, c: Ctx) => handle(r, (await c.params).resource, 'remove');
