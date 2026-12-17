'use client';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/adminApi';
import { notifyAdmin } from '@/components/AdminToastProvider';
import { fmt, istInputToIso } from '@/lib/format';

type Team = { id: string; team_name: string };
type Match = { id: string; round_label: string; match_no: number; scheduled_at?: string | null; status: string };
type Score = { placement: string; points: string; kills: string };
type PrizeTier = { id: string; label: string; amount: number; sort_order: number };
type PrizeAward = { id: string; registration_id: string; award_label: string; amount: number; payment_status: 'pending'|'processing'|'paid'; payment_reference?: string | null; published: boolean };
type RoundResult = { id: string; match_id: string; registration_id: string; placement: number | null; points: number; kills: number; published: boolean };

export default function ManagePanel({ tid, matches, teams, roundResults, prizeTiers, prizeAwards, tournamentStatus, featureSchemaReady }: {
  tid: string; matches: Match[]; teams: Team[]; roundResults: RoundResult[];
  prizeTiers: PrizeTier[]; prizeAwards: PrizeAward[]; tournamentStatus: string;
  featureSchemaReady: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<'rounds'|'scores'|'prizes'>('rounds');
  const [selectedMatch, setSelectedMatch] = useState(matches[0]?.id ?? '');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [tierRows, setTierRows] = useState(prizeTiers.map(x => ({...x, amount: String(x.amount)})));
  const [awardRows, setAwardRows] = useState<Record<string,{amount:string;label:string;payment_status:string;published:boolean}>>(() => {
    const out: Record<string,{amount:string;label:string;payment_status:string;published:boolean}> = {};
    teams.forEach(team => {
      const award = prizeAwards.find(x => x.registration_id === team.id);
      out[team.id] = { amount: award ? String(award.amount) : '0', label: award?.award_label ?? 'Tournament prize', payment_status: award?.payment_status ?? 'pending', published: award?.published ?? false };
    });
    return out;
  });
  const activeScores = useMemo(() => {
    const out: Record<string,Score> = {};
    teams.forEach(team => {
      const score = roundResults.find(x => x.match_id === selectedMatch && x.registration_id === team.id);
      out[team.id] = { placement: score?.placement == null ? '' : String(score.placement), points: String(score?.points ?? 0), kills: String(score?.kills ?? 0) };
    });
    return out;
  }, [teams, roundResults, selectedMatch]);
  const [scores, setScores] = useState<Record<string,Record<string,Score>>>({});
  const rows: Record<string,Record<string,Score>> = scores[selectedMatch] ? scores : {...scores, [selectedMatch]: activeScores};
  const currentRows = rows[selectedMatch] ?? activeScores;
  const totals = useMemo(() => teams.map(team => {
    const own = roundResults.filter(x => x.registration_id === team.id);
    return { ...team, points: own.reduce((n,x)=>n+x.points,0), kills: own.reduce((n,x)=>n+x.kills,0), played: new Set(own.map(x=>x.match_id)).size };
  }).sort((a,b)=>b.points-a.points || b.kills-a.kills), [teams,roundResults]);
  const run = async (fn:()=>Promise<unknown>, success:string) => {
    setBusy(true); setMessage('');
    try { await fn(); setMessage(success); notifyAdmin(success,'success'); router.refresh(); }
    catch (error:any) { const msg=error?.message || 'Action failed'; setMessage(msg); notifyAdmin(msg,'error'); }
    finally { setBusy(false); }
  };
  const addRound = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const form=e.currentTarget; const f=new FormData(form);
    run(async()=>{ const label=String(f.get('round_label')||'').trim(); const matchNo=Number(f.get('match_no')); await adminApi('matches','POST',{tournament_id:tid,round_label:label,match_no:matchNo,scheduled_at:f.get('scheduled_at')?istInputToIso(String(f.get('scheduled_at'))):null,status:String(f.get('status')||'scheduled')}); form.reset(); },'Round added');
  };
  const saveScores = (publish=false) => run(async()=>{
    if(publish && tournamentStatus!=='completed') throw new Error('Mark the tournament completed before publishing results.');
    for(const team of teams){
      const row=currentRows[team.id] ?? {placement:'',points:'0',kills:'0'};
      const existing=roundResults.find(x=>x.match_id===selectedMatch && x.registration_id===team.id);
      if(!row.placement.trim()){
        if(existing) await adminApi('round_results','DELETE',undefined,`?id=${existing.id}`);
        continue;
      }
      const placement=Number(row.placement), points=Number(row.points||0), kills=Number(row.kills||0);
      if(!Number.isInteger(placement)||placement<1||!Number.isInteger(points)||points<0||!Number.isInteger(kills)||kills<0) throw new Error('Enter valid placement, points and kills for '+team.team_name);
      await adminApi('round_results','POST',{tournament_id:tid,match_id:selectedMatch,registration_id:team.id,placement,points,kills,published:publish});
    }
  },publish?'Round scores published':'Round scores saved privately');
  const savePrizes = () => run(async()=>{
    const retained = new Set(tierRows.map(x=>x.id).filter(Boolean));
    for(const existing of prizeTiers) if(!retained.has(existing.id)) await adminApi('prize_tiers','DELETE',undefined,`?id=${existing.id}`);
    let nextOrder = Math.max(0,...prizeTiers.map(x=>x.sort_order))+1;
    for(const tier of tierRows){
      const amount=Number(tier.amount);
      if(!tier.label.trim()||!Number.isFinite(amount)||amount<0) throw new Error('Check prize labels and amounts.');
      await adminApi('prize_tiers','POST',{tournament_id:tid,label:tier.label,amount,sort_order:tier.id?tier.sort_order:nextOrder++});
    }
  },'Prize pool saved and visible on registration');
  const assignPrizesByLeaderboard = () => {
    const ranked = [...totals].sort((a,b)=>b.points-a.points || b.kills-a.kills);
    const orderedTiers = [...tierRows].sort((a,b)=>a.sort_order-b.sort_order);
    const next: typeof awardRows = {};
    teams.forEach(team => { next[team.id] = { amount:'0', label:'Tournament prize', payment_status:'pending', published:false }; });
    orderedTiers.forEach((tier,index) => {
      const winner = ranked[index];
      if(winner && Number(tier.amount)>0) next[winner.id] = { amount:String(tier.amount), label:tier.label, payment_status:'pending', published:false };
    });
    setAwardRows(next);
    setMessage(orderedTiers.length ? 'Prize amounts mapped to leaderboard positions. Review and save the awards.' : 'Configure and save prize positions first.');
  };
  const saveAwards = () => run(async()=>{
    if(tournamentStatus!=='completed') throw new Error('Complete the tournament before assigning final awards.');
    for(const team of teams){
      const row=awardRows[team.id]; const amount=Number(row.amount);
      if(!Number.isFinite(amount)||amount<0||!row.label.trim()) throw new Error('Check award details for '+team.team_name);
      const existing=prizeAwards.find(x=>x.registration_id===team.id);
      if(amount===0){ if(existing) await adminApi('prize_awards','DELETE',undefined,`?id=${existing.id}`); continue; }
      await adminApi('prize_awards', existing?'PATCH':'POST', existing?{id:existing.id,award_label:row.label,amount,payment_status:row.payment_status,published:row.published}:{tournament_id:tid,registration_id:team.id,award_label:row.label,amount,payment_status:row.payment_status,published:row.published});
    }
  },'Winner awards saved');
  const setTournamentStatus = () => run(()=>adminApi('tournaments','PATCH',{id:tid,status:'completed'}),'Tournament marked completed');
  const publishAllScores = () => saveScores(true);
  return <div className="grid gap-6">
    <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.05] p-4 flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-xs font-black uppercase tracking-widest text-cyan-300">Tournament control</p><p className="mt-1 text-sm text-slate-300">Manage rounds, cumulative points, advertised prizes and final winners.</p></div>
      <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-bold uppercase">{tournamentStatus}</span>
    </div>
    {!featureSchemaReady && <div role="alert" className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">
      <b>Tournament scoring and prize tools are not ready yet.</b>
      <p className="mt-1 text-amber-100/80">The required Supabase migration has not been detected or the new tables are not accessible. Round scoring, prize setup and winner publication are disabled until the database is updated. Existing registration and entry-payment features are kept separate.</p>
    </div>}
    <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-white/[0.035] p-1" role="tablist" aria-label="Tournament management">
      {([['rounds','Rounds'],['scores','Team scores'],['prizes','Prize pool & winners']] as const).map(([key,label])=><button key={key} type="button" role="tab" aria-selected={tab===key} onClick={()=>setTab(key)} className={'rounded-lg px-2 py-3 text-xs sm:text-sm font-bold '+(tab===key?'bg-cyan-400/15 text-cyan-200':'text-slate-400 hover:text-white')}>{label}</button>)}
    </div>
    {message&&<div role="status" className="rounded-xl border border-white/10 bg-white/5 p-3 text-sm">{message}</div>}
    {tab==='rounds'&&<section className="card grid gap-4">
      <div><h2 className="text-xl font-black">Tournament rounds</h2><p className="mt-1 text-sm text-muted">Add as many rounds or matches as this tournament needs.</p></div>
      <div className="overflow-x-auto"><table><thead><tr><th>Match</th><th>Round</th><th>Schedule</th><th>Status</th><th/></tr></thead><tbody>
        {matches.map(m=><tr key={m.id}><td>{m.match_no}</td><td><b>{m.round_label}</b></td><td>{m.scheduled_at?fmt(m.scheduled_at):'—'}</td><td><select className="input !w-auto !py-1.5" value={m.status} onChange={e=>run(()=>adminApi('matches','PATCH',{id:m.id,status:e.target.value}),'Round status updated')}>{['scheduled','live','completed','cancelled'].map(s=><option key={s}>{s}</option>)}</select></td><td><button className="btn sm danger" disabled={busy} onClick={()=>confirm('Delete this round? Its saved scores will also be deleted.')&&run(()=>adminApi('matches','DELETE',undefined,`?id=${m.id}`),'Round deleted')}>Delete</button></td></tr>)}
        {!matches.length&&<tr><td colSpan={5} className="text-muted">No rounds yet. Add your first round below.</td></tr>}
      </tbody></table></div>
      <form onSubmit={addRound} className="grid items-end gap-3 sm:grid-cols-5">
        <div><label className="l">Round name</label><input name="round_label" className="input" required placeholder="Round 1 / Final" /></div>
        <div><label className="l">Round number</label><input name="match_no" type="number" min="1" defaultValue={matches.length+1} className="input" required /></div>
        <div><label className="l">Date & time</label><input name="scheduled_at" type="datetime-local" className="input"/></div>
        <div><label className="l">Status</label><select name="status" className="input"><option>scheduled</option><option>live</option><option>completed</option><option>cancelled</option></select></div>
        <button className="btn" disabled={busy||!featureSchemaReady}>Add round</button>
      </form>
    </section>}
    {tab==='scores'&&<section className="card grid gap-4">
      <div><h2 className="text-xl font-black">Round scores & leaderboard</h2><p className="mt-1 text-sm text-muted">Enter each team's placement, kills and points separately for every round. Cumulative totals update from all saved rounds.</p></div>
      <div className="flex flex-wrap items-end gap-3"><div className="min-w-56 flex-1"><label className="l">Choose round</label><select className="input" value={selectedMatch} onChange={e=>setSelectedMatch(e.target.value)}><option value="">Select a round</option>{matches.map(m=><option key={m.id} value={m.id}>{m.match_no}. {m.round_label}</option>)}</select></div><button className="btn" disabled={busy||!featureSchemaReady||!selectedMatch||!teams.length} onClick={()=>saveScores(false)}>Save round scores</button><button className="btn secondary" disabled={busy||!featureSchemaReady||!selectedMatch||!teams.length||tournamentStatus!=='completed'} onClick={publishAllScores}>Publish this round</button></div>
      {!selectedMatch?<p className="text-sm text-muted">Add a round first.</p>:<div className="overflow-x-auto"><table><thead><tr><th>Team</th><th>Placement</th><th>Kills</th><th>Points</th></tr></thead><tbody>
        {teams.map(team=><tr key={team.id}><td><b>{team.team_name}</b></td>{(['placement','kills','points'] as const).map(key=><td key={key}><input type="number" min={key==='placement'?1:0} step="1" className="input !w-24 !py-1.5" value={currentRows[team.id]?.[key]??''} onChange={e=>setScores(prev=>({...prev,[selectedMatch]:{...currentRows,[team.id]:{...currentRows[team.id],[key]:e.target.value}}}))}/></td>)}</tr>)}
        {!teams.length&&<tr><td colSpan={4} className="text-muted">Approve registrations to enter scores.</td></tr>}
      </tbody></table></div>}
      <div><h3 className="mb-2 font-black">Cumulative leaderboard preview</h3><div className="overflow-x-auto"><table><thead><tr><th>Rank</th><th>Team</th><th>Points</th><th>Kills</th><th>Rounds</th></tr></thead><tbody>{totals.map((x,i)=><tr key={x.id}><td>#{i+1}</td><td><b>{x.team_name}</b></td><td>{x.points}</td><td>{x.kills}</td><td>{x.played}</td></tr>)}</tbody></table></div></div>
      <p className="text-xs text-muted">Scores remain private until the tournament is completed and you publish each round.</p>
    </section>}
    {tab==='prizes'&&<section className="grid gap-5">
      <div className="card grid gap-4"><div><h2 className="text-xl font-black">Advertised prize pool</h2><p className="mt-1 text-sm text-muted">These amounts are visible to everyone on the tournament and registration pages before they register.</p></div>
        <div className="grid gap-3">{tierRows.map((tier,index)=><div key={tier.id||index} className="grid grid-cols-[1fr_130px_auto] items-end gap-2"><div><label className="l">Position / award</label><input className="input" value={tier.label} onChange={e=>setTierRows(prev=>prev.map((x,i)=>i===index?{...x,label:e.target.value}:x))}/></div><div><label className="l">Prize (₹)</label><input type="number" min="0" className="input" value={tier.amount} onChange={e=>setTierRows(prev=>prev.map((x,i)=>i===index?{...x,amount:e.target.value}:x))}/></div><button className="btn danger" type="button" onClick={()=>setTierRows(prev=>prev.filter((_,i)=>i!==index))}>Remove</button></div>)}</div>
        <div className="flex flex-wrap gap-2"><button className="btn secondary" type="button" disabled={!featureSchemaReady} onClick={()=>setTierRows(prev=>[...prev,{id:'',label:`Position ${prev.length+1}`,amount:'0',sort_order:Math.max(0,...prev.map(x=>x.sort_order))+1}])}>Add prize position</button><button className="btn" disabled={busy||!featureSchemaReady} onClick={savePrizes}>Save public prize pool</button></div>

      </div>
      <div className="card grid gap-4"><div><h2 className="text-xl font-black">Finalize winners & payments</h2><p className="mt-1 text-sm text-muted">Choose only the teams you want to reward. Set zero for teams receiving no prize. Awards can be published only after completion.</p></div>
        {tournamentStatus!=='completed'?<div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3"><p className="text-sm text-amber-200">Tournament is not completed yet. Finish scoring, then mark it completed to unlock winner publication.</p><button className="btn mt-3" disabled={busy||!featureSchemaReady} onClick={setTournamentStatus}>Mark tournament completed</button></div>:<p className="text-sm text-emerald-300">Tournament completed. You can now publish verified winners and results.</p>}
        <div className="flex flex-wrap items-center gap-2"><button type="button" className="btn secondary" onClick={assignPrizesByLeaderboard} disabled={!featureSchemaReady||!tierRows.length||!totals.length}>Auto-assign by leaderboard</button><span className="text-xs text-muted">Prize position 1 goes to rank 1; position 2 to rank 2, etc. You can edit every amount manually.</span></div>
        <div className="overflow-x-auto"><table><thead><tr><th>Team</th><th>Prize label</th><th>Amount ₹</th><th>Payment</th><th>Publish</th></tr></thead><tbody>
          {teams.map(team=><tr key={team.id}><td><b>{team.team_name}</b></td><td><input className="input !min-w-32" value={awardRows[team.id]?.label??'Winner'} onChange={e=>setAwardRows(prev=>({...prev,[team.id]:{...prev[team.id],label:e.target.value}}))}/></td><td><input type="number" min="0" className="input !w-28" value={awardRows[team.id]?.amount??'0'} onChange={e=>setAwardRows(prev=>({...prev,[team.id]:{...prev[team.id],amount:e.target.value}}))}/></td><td><select className="input !min-w-28" value={awardRows[team.id]?.payment_status??'pending'} onChange={e=>setAwardRows(prev=>({...prev,[team.id]:{...prev[team.id],payment_status:e.target.value}}))}>{['pending','processing','paid'].map(s=><option key={s}>{s}</option>)}</select></td><td><input aria-label={`Publish prize for ${team.team_name}`} type="checkbox" checked={awardRows[team.id]?.published??false} onChange={e=>setAwardRows(prev=>({...prev,[team.id]:{...prev[team.id],published:e.target.checked}}))}/></td></tr>)}
          {!teams.length&&<tr><td colSpan={5} className="text-muted">Approve teams before assigning prizes.</td></tr>}
        </tbody></table></div>
        <button className="btn" disabled={busy||!featureSchemaReady||tournamentStatus!=='completed'||!teams.length} onClick={saveAwards}>Save winner awards & publication</button>
      </div>
    </section>}
  </div>;
}
