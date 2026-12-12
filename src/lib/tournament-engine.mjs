/**
 * Deterministic, side-effect-free tournament scheduling primitives.
 * Persist generated fixtures only after organizer confirmation.
 */
function assertEntrants(entrants) {
  if (!Array.isArray(entrants) || entrants.length < 2) throw new Error('At least two entrants are required.');
  const ids = new Set();
  for (const entrant of entrants) {
    if (!entrant || typeof entrant.id !== 'string' || !entrant.id.trim()) throw new Error('Every entrant needs an id.');
    if (ids.has(entrant.id)) throw new Error('Entrant ids must be unique.');
    ids.add(entrant.id);
  }
}
const nextPowerOfTwo = (n) => { let size=1; while(size<n) size*=2; return size; };
function seedOrder(size) {
  let order=[1,2];
  while(order.length<size) { const ceiling=order.length*2+1; order=order.flatMap(seed=>[seed,ceiling-seed]); }
  return order;
}

/** @param {{id:string,name:string,seed?:number}[]} entrants */
export function generateSingleElimination(entrants) {
  assertEntrants(entrants);
  const sorted=[...entrants].sort((a,b)=>(a.seed??Number.MAX_SAFE_INTEGER)-(b.seed??Number.MAX_SAFE_INTEGER)||a.name.localeCompare(b.name));
  const slots=nextPowerOfTwo(sorted.length), bySeed=new Map(sorted.map((e,i)=>[i+1,e]));
  const rounds=[], first=[];
  const order=seedOrder(slots);
  for(let i=0;i<order.length;i+=2) {
    const a=bySeed.get(order[i])??null, b=bySeed.get(order[i+1])??null;
    first.push({id:`R1-M${first.length+1}`,round:1,matchNumber:first.length+1,entrantA:a,entrantB:b,bye:Boolean(a)!==Boolean(b),nextMatchId:null,nextSlot:null});
  }
  rounds.push(first);
  let previous=first, round=2, total=first.length;
  while(previous.length>1) {
    const count=previous.length/2;
    const next=Array.from({length:count},(_,i)=>({id:`R${round}-M${i+1}`,round,matchNumber:++total,entrantA:null,entrantB:null,bye:false,nextMatchId:null,nextSlot:null}));
    previous.forEach((match,index)=>{match.nextMatchId=next[Math.floor(index/2)].id;match.nextSlot=index%2===0?'A':'B';});
    rounds.push(next); previous=next; round++;
  }
  return {format:'single_elimination',slots,rounds};
}

/** @param {{id:string,name:string,seed?:number}[]} entrants */
export function generateRoundRobin(entrants) {
  assertEntrants(entrants);
  const field=[...entrants].sort((a,b)=>(a.seed??0)-(b.seed??0)||a.name.localeCompare(b.name));
  if(field.length%2) field.push(null);
  const rounds=[], size=field.length;
  for(let round=0;round<size-1;round++) {
    const fixtures=[];
    for(let i=0;i<size/2;i++) {
      const left=field[i],right=field[size-1-i]; if(!left||!right) continue;
      const swap=(round+i)%2===1;
      fixtures.push({id:`R${round+1}-M${fixtures.length+1}`,round:round+1,matchNumber:round*(size/2)+fixtures.length+1,entrantA:swap?right:left,entrantB:swap?left:right,bye:false});
    }
    rounds.push(fixtures);
    const fixed=field[0],rotating=field.slice(1); rotating.unshift(rotating.pop()); field.splice(0,field.length,fixed,...rotating);
  }
  return {format:'round_robin',rounds};
}

/** Pair a Swiss round by score proximity, avoiding rematches where possible. */
export function pairSwissRound(standings) {
  if(!Array.isArray(standings)||standings.length<2) throw new Error('At least two standings are required.');
  const ids=new Set();
  for(const row of standings) {
    if(!row?.id||ids.has(row.id)) throw new Error('Swiss standings require unique entrant ids.');
    if(!Number.isFinite(row.points)||row.points<0) throw new Error('Swiss points must be non-negative numbers.');
    ids.add(row.id);
  }
  const ranked=[...standings].sort((a,b)=>b.points-a.points||(b.buchholz??0)-(a.buchholz??0)||(a.seed??Number.MAX_SAFE_INTEGER)-(b.seed??Number.MAX_SAFE_INTEGER)||a.id.localeCompare(b.id));
  let bye=null;
  if(ranked.length%2) { const eligible=ranked.filter(row=>!row.receivedBye); bye=eligible.at(-1)??ranked.at(-1); ranked.splice(ranked.indexOf(bye),1); }
  const fixtures=[];
  while(ranked.length) {
    const first=ranked.shift(), opponents=new Set(first.opponents??[]);
    let index=ranked.findIndex(candidate=>!opponents.has(candidate.id)&&!(candidate.opponents??[]).includes(first.id));
    if(index<0) index=0;
    const [second]=ranked.splice(index,1);
    fixtures.push({id:`SWISS-M${fixtures.length+1}`,round:1,matchNumber:fixtures.length+1,entrantA:first,entrantB:second,bye:false,rematch:opponents.has(second.id)});
  }
  if(bye) fixtures.push({id:'SWISS-BYE',round:1,matchNumber:fixtures.length+1,entrantA:bye,entrantB:null,bye:true,rematch:false});
  return {format:'swiss',fixtures};
}
