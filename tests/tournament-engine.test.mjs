import test from 'node:test';
import assert from 'node:assert/strict';
import {generateSingleElimination,generateRoundRobin,pairSwissRound} from '../src/lib/tournament-engine.mjs';
const entrants=n=>Array.from({length:n},(_,i)=>({id:`t${i+1}`,name:`Team ${i+1}`,seed:i+1}));

test('single elimination creates power-of-two bracket and advances byes',()=>{
 const p=generateSingleElimination(entrants(5));
 assert.equal(p.slots,8); assert.equal(p.rounds.length,3);
 assert.equal(p.rounds[0].filter(m=>m.bye).length,3);
 assert.ok(p.rounds[0].every(m=>m.nextMatchId&&['A','B'].includes(m.nextSlot)));
 assert.equal(p.rounds[2].length,1);
});
test('single elimination rejects duplicate ids',()=>assert.throws(()=>generateSingleElimination([{id:'x',name:'A'},{id:'x',name:'B'}]),/unique/));
test('round robin schedules every pair exactly once',()=>{
 const p=generateRoundRobin(entrants(4)), pairs=p.rounds.flatMap(r=>r.map(m=>[m.entrantA.id,m.entrantB.id].sort().join(':')));
 assert.equal(p.rounds.length,3); assert.equal(pairs.length,6); assert.equal(new Set(pairs).size,6);
});
test('odd round robin field gives each entrant one bye',()=>{
 const p=generateRoundRobin(entrants(5)), byes=new Set();
 assert.equal(p.rounds.length,5);
 for(const round of p.rounds){const playing=new Set(round.flatMap(m=>[m.entrantA.id,m.entrantB.id]));const absent=entrants(5).filter(e=>!playing.has(e.id));assert.equal(absent.length,1);byes.add(absent[0].id);}
 assert.equal(byes.size,5);
});
test('Swiss avoids rematches and assigns one bye in odd field',()=>{
 const p=pairSwissRound([{id:'a',points:3,opponents:['b']},{id:'b',points:3,opponents:['a']},{id:'c',points:1,opponents:[]},{id:'d',points:0,opponents:[],receivedBye:true},{id:'e',points:0,opponents:[]}]);
 assert.equal(p.fixtures.filter(m=>m.bye).length,1);
 assert.ok(!p.fixtures.some(m=>m.entrantA.id==='a'&&m.entrantB.id==='b'));
});
test('Swiss rejects negative points',()=>assert.throws(()=>pairSwissRound([{id:'a',points:-1},{id:'b',points:0}]),/non-negative/));
