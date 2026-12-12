/**
 * Deterministic, side-effect-free tournament scheduling primitives.
 * Persist generated fixtures only after an organizer confirms the plan.
 */

/** @typedef {{ id: string, name: string, seed?: number }} Entrant */
/** @typedef {{ id: string, round: number, matchNumber: number, entrantA: Entrant|null, entrantB: Entrant|null, bye: boolean }} Fixture */

function assertEntrants(entrants) {
  if (!Array.isArray(entrants) || entrants.length < 2) throw new Error('At least two entrants are required.');
  const ids = new Set();
  for (const entrant of entrants) {
    if (!entrant || typeof entrant.id !== 'string' || !entrant.id.trim()) throw new Error('Every entrant needs an id.');
    if (ids.has(entrant.id)) throw new Error('Entrant ids must be unique.');
    ids.add(entrant.id);
  }
}

function nextPowerOfTwo(value) {
  let size = 1;
  while (size < value) size *= 2;
  return size;
}

function seedOrder(size) {
  let order = [1, 2];
  while (order.length < size) {
    const nextSize = order.length * 2 + 1;
    order = order.flatMap((seed) => [seed, nextSize - seed]);
  }
  return order;
}

/**
 * Creates a seeded single-elimination bracket. First-round byes are explicit
 * fixtures and later-round slots are intentionally empty until results advance.
 * @param {Entrant[]} entrants
 * @returns {{format:'single_elimination', slots:number, rounds:Fixture[][]}}
 */
export function generateSingleElimination(entrants) {
  assertEntrants(entrants);
  const sorted = [...entrants].sort((a,b) => (a.seed ?? Number.MAX_SAFE_INTEGER) - (b.seed ?? Number.MAX_SAFE_INTEGER) || a.name.localeCompare(b.name));
  const slots = nextPowerOfTwo(sorted.length);
  const bySeed = new Map(sorted.map((entrant, index) => [index + 1, entrant]));
  const firstRound = seedOrder(slots).reduce((fixtures, seed, index, order) => {
    if (index % 2 === 0) {
      const otherSeed = order[index + 1];
      const entrantA = bySeed.get(seed) ?? null;
      const entrantB = bySeed.get(otherSeed) ?? null;
      fixtures.push({ id: `R1-M${fixtures.length + 1}`, round: 1, matchNumber: fixtures.length + 1, entrantA, entrantB, bye: Boolean(entrantA) !== Boolean(entrantB) });
    }
    return fixtures;
  }, []);
  const rounds = [firstRound];
  let matchCount = firstRound.length;
  let previousCount = firstRound.length;
  let round = 2;
  while (previousCount > 1) {
    const count = Math.ceil(previousCount / 2);
    const fixtures = Array.from({length:count}, (_,index) => ({
      id: `R${round}-M${index+1}`, round, matchNumber: ++matchCount, entrantA:null, entrantB:null, bye:false
    }));
    rounds.push(fixtures);
    previousCount = count;
    round++;
  }
  return { format:'single_elimination', slots, rounds };
}

/**
 * Generates a round-robin schedule using the circle method. Odd fields receive
 * one bye per round. Home/away orientation alternates to reduce first-mover bias.
 * @param {Entrant[]} entrants
 */
export function generateRoundRobin(entrants) {
  assertEntrants(entrants);
  const field = [...entrants].sort((a,b) => (a.seed ?? 0) - (b.seed ?? 0) || a.name.localeCompare(b.name));
  if (field.length % 2) field.push(null);
  const rounds = [];
  const count = field.length;
  for (let round = 0; round < count - 1; round++) {
    const fixtures = [];
    for (let i = 0; i < count / 2; i++) {
      const left = field[i], right = field[count - 1 - i];
      if (!left || !right) continue;
      const swap = (round + i) % 2 === 1;
      fixtures.push({
        id: `R${round+1}-M${fixtures.length+1}`,
        round: round+1,
        matchNumber: rounds.reduce((sum, r) => sum + r.length, 0) + fixtures.length + 1,
        entrantA: swap ? right : left,
        entrantB: swap ? left : right,
        bye:false
      });
    }
    rounds.push(fixtures);
    const fixed = field[0];
    const rotating = field.slice(1);
    rotating.unshift(rotating.pop());
    field.splice(0, field.length, fixed, ...rotating);
  }
  return { format:'round_robin', rounds };
}

/**
 * Pairs one Swiss round, prioritising score proximity while preventing rematches.
 * The lowest-ranked eligible entrant receives a bye in odd fields.
 * @param {Entrant[]} standings Entrants with points and optional opponents/bye history.
 */
export function pairSwissRound(standings) {
  if (!Array.isArray(standings) || standings.length < 2) throw new Error('At least two standings are required.');
  const ids = new Set();
  for (const row of standings) {
    if (!row?.id || ids.has(row.id)) throw new Error('Swiss standings require unique entrant ids.');
    if (!Number.isFinite(row.points) || row.points < 0) throw new Error('Swiss points must be non-negative numbers.');
    ids.add(row.id);
  }
  const ranked = [...standings].sort((a,b) => b.points-a.points || (b.buchholz ?? 0)-(a.buchholz ?? 0) || (a.seed ?? Number.MAX_SAFE_INTEGER)-(b.seed ?? Number.MAX_SAFE_INTEGER) || a.id.localeCompare(b.id));
  let bye = null;
  if (ranked.length % 2) {
    const eligible = ranked.filter((row) => !row.receivedBye);
    bye = eligible.at(-1) ?? ranked.at(-1);
    ranked.splice(ranked.indexOf(bye), 1);
  }
  const fixtures = [];
  while (ranked.length) {
    const first = ranked.shift();
    const previous = new Set(first.opponents ?? []);
    let candidateIndex = ranked.findIndex((candidate) => !(candidate.opponents ?? []).includes(first.id) && !previous.has(candidate.id));
    if (candidateIndex < 0) candidateIndex = 0; // unavoidable rematch only when all remaining pairings repeat
    const [second] = ranked.splice(candidateIndex, 1);
    fixtures.push({ id:`SWISS-M${fixtures.length+1}`, round:1, matchNumber:fixtures.length+1, entrantA:first, entrantB:second, bye:false, rematch:(first.opponents ?? []).includes(second.id) });
  }
  if (bye) fixtures.push({ id:`SWISS-BYE`, round:1, matchNumber:fixtures.length+1, entrantA:bye, entrantB:null, bye:true, rematch:false });
  return { format:'swiss', fixtures };
}
