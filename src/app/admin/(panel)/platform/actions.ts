'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getAdmin } from '@/lib/auth';

function value(form: FormData, key: string) { return String(form.get(key) ?? '').trim(); }
function slugify(input: string) { return input.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90); }

export async function createSeason(form: FormData) {
  const admin=await getAdmin(); if(!admin) redirect('/admin/login?denied=1');
  const name=value(form,'name'), starts=value(form,'starts_at'), ends=value(form,'ends_at'), tournamentId=value(form,'tournament_id');
  const startDate=new Date(starts), endDate=new Date(ends);
  if(name.length<3||!Number.isFinite(startDate.getTime())||!Number.isFinite(endDate.getTime())||endDate<=startDate) redirect('/admin/platform?error=season');
  const slug=slugify(value(form,'slug')||name);
  const {data:season,error}=await admin.sb.from('seasons').insert({name,slug,starts_at:startDate.toISOString(),ends_at:endDate.toISOString(),status:startDate<=new Date()&&endDate>=new Date()?'active':'upcoming',created_by:admin.user.id}).select('id').single();
  if(error||!season) redirect('/admin/platform?error=season-save');
  if(tournamentId){const {error:linkError}=await admin.sb.from('tournament_seasons').insert({season_id:season.id,tournament_id:tournamentId});if(linkError) redirect('/admin/platform?error=season-link');}
  revalidatePath('/admin/platform'); revalidatePath('/leaderboards'); redirect('/admin/platform?notice=season-created');
}

export async function createAnnouncement(form: FormData) {
  const admin=await getAdmin(); if(!admin) redirect('/admin/login?denied=1');
  const title=value(form,'title'), body=value(form,'body'), excerpt=value(form,'excerpt'), category=value(form,'category'), source=value(form,'source_url');
  const status=value(form,'status')==='published'?'published':'draft';
  if(title.length<5||body.length<10) redirect('/admin/platform?error=announcement');
  const slug=slugify(value(form,'slug')||title);
  const {error}=await admin.sb.from('announcements').insert({title,slug,body,excerpt,category,status,source_url:source||null,created_by:admin.user.id,published_at:status==='published'?new Date().toISOString():null});
  if(error) redirect('/admin/platform?error=announcement-save');
  revalidatePath('/admin/platform'); revalidatePath('/news'); redirect('/admin/platform?notice=announcement-created');
}

export async function reviewResult(form: FormData) {
  const admin=await getAdmin(); if(!admin) redirect('/admin/login?denied=1');
  const id=value(form,'id'), decision=value(form,'decision');
  if(!id||!['approved','rejected'].includes(decision)) redirect('/admin/platform?error=result');
  const {data:submission,error}=await admin.sb.from('result_submissions').select('id,tournament_id,registration_id,placement,points,kills').eq('id',id).maybeSingle();
  if(error||!submission) redirect('/admin/platform?error=result-not-found');
  const {error:updateError}=await admin.sb.from('result_submissions').update({status:decision,reviewed_by:admin.user.id,reviewed_at:new Date().toISOString()}).eq('id',id);
  if(updateError) redirect('/admin/platform?error=result-review');
  if(decision==='approved'&&submission.placement){
    const {error:publishError}=await admin.sb.from('tournament_results').upsert({tournament_id:submission.tournament_id,registration_id:submission.registration_id,placement:submission.placement,points:submission.points,kills:submission.kills,published:true},{onConflict:'tournament_id,registration_id'});
    if(publishError) redirect('/admin/platform?error=result-publish');
  }
  if(decision==='rejected') await admin.sb.from('tournament_results').update({published:false}).eq('tournament_id',submission.tournament_id).eq('registration_id',submission.registration_id);
  revalidatePath('/admin/platform'); revalidatePath('/results'); revalidatePath('/leaderboards'); redirect('/admin/platform?notice=result-reviewed');
}

export async function resolveDispute(form: FormData) {
  const admin=await getAdmin(); if(!admin) redirect('/admin/login?denied=1');
  const id=value(form,'id'), resolution=value(form,'resolution');
  if(!id||resolution.length<5) redirect('/admin/platform?error=dispute');
  const {error}=await admin.sb.from('tournament_disputes').update({status:'resolved',resolution,resolved_by:admin.user.id,resolved_at:new Date().toISOString()}).eq('id',id);
  if(error) redirect('/admin/platform?error=dispute-save');
  revalidatePath('/admin/platform'); redirect('/admin/platform?notice=dispute-resolved');
}

export async function createPrize(form: FormData) {
  const admin=await getAdmin(); if(!admin) redirect('/admin/login?denied=1');
  if(admin.role!=='super_admin') redirect('/admin/platform?error=finance-access');
  const tournament_id=value(form,'tournament_id'), registration_id=value(form,'registration_id'), amount=Number(value(form,'amount')), currency=value(form,'currency')||'INR';
  if(!tournament_id||!Number.isFinite(amount)||amount<=0||!['INR','USD','GBP','EUR'].includes(currency)) redirect('/admin/platform?error=prize');
  if(registration_id){const {data:registration}=await admin.sb.from('registrations').select('id').eq('id',registration_id).eq('tournament_id',tournament_id).maybeSingle();if(!registration) redirect('/admin/platform?error=prize-registration-mismatch');}
  const {error}=await admin.sb.from('prize_distributions').insert({tournament_id,registration_id:registration_id||null,amount,currency,status:'planned',internal_note:value(form,'internal_note'),approved_by:admin.user.id});
  if(error) redirect('/admin/platform?error=prize-save');
  revalidatePath('/admin/platform'); redirect('/admin/platform?notice=prize-added');
}

export async function createAchievement(form: FormData) {
  const admin=await getAdmin(); if(!admin) redirect('/admin/login?denied=1');
  const title=value(form,'title'), description=value(form,'description'), user_id=value(form,'user_id'), team_id=value(form,'team_id'), tournament_id=value(form,'tournament_id');
  if(title.length<3||(!user_id&&!team_id)) redirect('/admin/platform?error=achievement');
  const {error}=await admin.sb.from('achievements').insert({title,description,user_id:user_id||null,team_id:team_id||null,tournament_id:tournament_id||null,status:'pending'});
  if(error) redirect('/admin/platform?error=achievement-save');
  revalidatePath('/admin/platform'); redirect('/admin/platform?notice=achievement-created');
}

export async function verifyAchievement(form: FormData) {
  const admin=await getAdmin(); if(!admin) redirect('/admin/login?denied=1');
  const id=value(form,'id');
  if(!id) redirect('/admin/platform?error=achievement');
  const {error}=await admin.sb.from('achievements').update({status:'verified',verified_by:admin.user.id,verified_at:new Date().toISOString()}).eq('id',id);
  if(error) redirect('/admin/platform?error=achievement-verify');
  revalidatePath('/admin/platform'); revalidatePath('/player'); redirect('/admin/platform?notice=achievement-verified');
}

export async function updatePrizeStatus(form: FormData) {
  const admin=await getAdmin(); if(!admin) redirect('/admin/login?denied=1');
  if(admin.role!=='super_admin') redirect('/admin/platform?error=finance-access');
  const id=value(form,'id'), status=value(form,'status'), payout_reference=value(form,'payout_reference');
  if(!id||!['approved','processing','paid','failed','cancelled'].includes(status)) redirect('/admin/platform?error=prize-status');
  if(status==='paid'&&payout_reference.length<4) redirect('/admin/platform?error=payout-reference');
  const {data:current}=await admin.sb.from('prize_distributions').select('status').eq('id',id).maybeSingle();
  const allowed:Record<string,string[]>={planned:['approved','cancelled'],approved:['processing','cancelled','failed'],processing:['paid','failed'],paid:[],failed:['processing'],cancelled:[]};
  if(!current||!allowed[current.status]?.includes(status)) redirect('/admin/platform?error=invalid-prize-transition');
  const patch:Record<string,unknown>={status};
  if(status==='paid'){patch.payout_reference=payout_reference;patch.paid_by=admin.user.id;patch.paid_at=new Date().toISOString();}
  const {error}=await admin.sb.from('prize_distributions').update(patch).eq('id',id);
  if(error) redirect('/admin/platform?error=prize-status-save');
  revalidatePath('/admin/platform'); redirect('/admin/platform?notice=prize-status-updated');
}

export async function createResultSubmission(form: FormData) {
  const admin=await getAdmin(); if(!admin) redirect('/admin/login?denied=1');
  const tournament_id=value(form,'tournament_id'), registration_id=value(form,'registration_id');
  const placement=Number(value(form,'placement')), points=Number(value(form,'points')||0), kills=Number(value(form,'kills')||0);
  if(!tournament_id||!registration_id||!Number.isInteger(placement)||placement<1||!Number.isInteger(points)||points<0||!Number.isInteger(kills)||kills<0) redirect('/admin/platform?error=result-entry');
  const {data:registration}=await admin.sb.from('registrations').select('id').eq('id',registration_id).eq('tournament_id',tournament_id).eq('status','approved').maybeSingle();
  if(!registration) redirect('/admin/platform?error=registration-tournament-mismatch');
  const {error}=await admin.sb.from('result_submissions').insert({tournament_id,registration_id,placement,points,kills,status:'pending',submitted_by:admin.user.id,notes:'Entered by organizer for verification workflow.'});
  if(error) redirect('/admin/platform?error=result-entry-save');
  revalidatePath('/admin/platform'); redirect('/admin/platform?notice=result-queued');
}
