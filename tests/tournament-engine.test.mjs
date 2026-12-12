import test from 'node:test';
import assert from 'node:assert/strict';
import { generateSingleElimination, generateRoundRobin, pairSwissRound } from '../src/lib/tournament-engine.mjs';

const entrants = (count) => Array.from({length:count}, (_,i) => ({id:`t${i+1}`,name:`Team ${i+1}`,seed:i+1}));

test('single elimination handles non-power-of-two fields with explicit byes', () => {
  const plan = generateSingleElimination(entrants(5));
  assert.equal(plan.slots, 8);
  assert.equal(plan.rounds.length, 3);
  assert.equal(plan.rounds[0].length, 4);
  assert.equal(plan.rounds[0].filter((match) => match.bye).length, 3);
  assert.equal(plan.rounds[2].length, 1);
});

test('single elimination rejects duplicate entrant ids', () => {
  assert.throws(() => generateSingleElimination([{id:'x',name:'A'},{id:'x',name:'B'}]), /unique/);
});

test('round robin schedules every pair exactly once for an even field', () => {
  const plan = generateRoundRobin(entrants(4));
  const pairs = plan.rounds.flatMap((round) => round.map((match) => [match.entrantA.id,match.entrantB.id].sort().join(':')));
  assert.equal(plan.rounds.length, 3);
  assert.equal(new Set(pairs).size, 6);
  assert.equal(pairs.length, 6);
});

test('round robin supports odd fields and gives each entrant a bye', () => {
  const plan = generateRoundRobin(entrants(5));
  const byes = new Set();
  assert.equal(plan.rounds.length, 5);
  for (const round of plan.rounds) {
    const playing = new Set(round.flatMap((m) => [m.entrantA.id,m.entrantB.id]));
    const absent = entrants(5).filter((e) => !playing.has(e.id));
    assert.equal(absent.length, 1);
    byes.add(absent[0].id);
  }
  assert.equal(byes.size, 5);
});

test('Swiss pairing avoids a known rematch and awards one bye in an odd field', () => {
  const rows = [
    {id:'a',points:3,opponents:['b']},
    {id:'b',points:3,opponents:['a']},
    {id:'c',points:1,opponents:[]},
    {id:'d',points:0,opponents:[],receivedBye:true},
    {id:'e',points:0,opponents:[]}
  ];
  const plan = pairSwissRound(rows);
  assert.equal(plan.fixtures.length, 3);
  assert.equal(plan.fixtures.filter((m) => m.bye).length, 1);
  const paired = plan.fixtures.filter((m) => !m.bye);
  assert.ok(!paired.some((m) => m.entrantA.id==='a' && m.entrantB.id==='b'));
});

test('Swiss rejects invalid points', () => {
  assert.throws(() => pairSwissRound([{id:'a',points:-1},{id:'b',points:0}]), /non-negative/);
});
