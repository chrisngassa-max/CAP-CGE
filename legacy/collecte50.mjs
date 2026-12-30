import {options50,buy50,exclusive50,limit50,motifs50} from './grille50.mjs'
import {paris} from './palmares.mjs'
const number=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
const validText=(s,max)=>typeof s==='string'&&s.length<=max&&!/[\u0000-\u0008]/.test(s)
const keyFor=(ctx)=>ctx.v+'-'+ctx.p
const valid=ctx=>ctx&&number(ctx.v,44)&&number(ctx.p,150)&&number(ctx.t,25000)&&number(ctx.rate,1600)&&validText(ctx.term,60)&&validText(ctx.q,32)&&(!ctx.q||/^V\d\d-[PS]\d\d-(Q)?\d{1,2}$/.test(ctx.q))&&Object.keys(ctx).every(k=>['v','p','t','rate','term','q'].includes(k))
export const status50=(s={})=>{
 const answers=s.answers||{},offer=answers[33]?.picks[0]
 const ready=s.visits>=2&&s.work&&s.review
 const next=ready?buy50.find(n=>!answers[n]&&(n!==34||[0,1].includes(offer))):null
 return {done:Object.keys(answers).map(Number),next:next||0,offer:offer??-1,visits:s.visits||0,work:!!s.work,review:!!s.review,marks:s.marks?.length||0}
}
export function collect50(record,d,now,info,json,fail){
 if(!info.open||d.wave!==info.wave)return json({error:'Avis suspendus. Actualise la page.'},409)
 const a=record.auto??={expires:now+2592000000,shown:[],pending:[],count:0}
 const s=a.study??={answers:{},marks:[],visits:0,seen:[],passages:[],first:now}
 const n=d.n,ctx=d.ctx
 const conflict=message=>json({error:message},409)
 if(d.action==='moment50'){
  if(!valid(ctx)||!ctx.v||!number(d.effect,2)||!number(d.reason,motifs50.length-1)||!validText(d.note,240))return fail()
  if(s.marks.length>=80)return conflict('Limite de repères atteinte.')
  if(!s.marks.some(m=>m.ctx.v===ctx.v&&m.ctx.t===ctx.t&&m.reason===d.reason&&m.effect===d.effect))
   s.marks.push({ctx,effect:d.effect,reason:d.reason,note:d.note.trim()})
 }else if(d.action==='answer50'){
  if(!number(n,50)||!n||!valid(ctx)||!Array.isArray(d.picks)||!validText(d.note,240)||!['ok','pass','na'].includes(d.kind))return fail()
  if(s.answers[n])return conflict('Ton avis a déjà été enregistré.')
  const {next,offer}=status50(s)
  if(buy50.includes(n)&&next!==n&&!(n===30&&s.work))return conflict('Cette étape du bilan n’est pas encore accessible.')
  const pick=d.picks,options=options50(n),amount=d.amount
  if(pick.length>limit50(n)||new Set(pick).size!==pick.length||pick.some(i=>!number(i,options.length-1))||(pick.length>1&&pick.some(i=>exclusive50(options[i]))))return fail()
  if(d.kind==='ok'){
   if(!pick.length||n===31&&pick[0]===0&&!d.note.trim())return fail()
   if(n===34&&pick[0]===0){if(!number(amount,9999999))return fail()}
   else if(amount!=null)return fail()
   if(n===44&&!ctx.term.trim())return fail()
  }else if(pick.length||d.note||amount!=null)return fail()
  s.answers[n]={n,picks:pick,amount:amount??null,offer:n===34?offer:null,kind:d.kind,note:d.note.trim(),ctx}
 }else if(d.action==='ask50'){
  if(!valid(ctx)||!Array.isArray(d.pool)||d.pool.length>50||d.pool.some(k=>!number(k,50)||!k)||typeof d.ready!=='boolean'||!['active','course','pause','review','home','shop','game','rank','pdf'].includes(d.event))return fail()
  if(a.muted)return json({prompt:null})
  if(!a.last||now-a.last>=1800000){a.count=0;s.visits++;s.teacher=0;s.passages=[]}
  a.last=now
  if(d.event==='review'&&ctx.q){s.review=true;s.work=true}
  if(d.event==='course'&&ctx.v)s.work=true
  if(!d.ready||a.count>=4||now-(a.previous||0)<180000)return json({prompt:null})
  const {next}=status50(s)
  const day=(Date.parse(paris(now))-Date.parse(paris(s.first)))/86400000
  const gap=ctx.v&&s.passages.includes(keyFor(ctx))
  if(gap)return json({prompt:null})
  let candidates=d.pool.filter(k=>!buy50.includes(k))
  if(d.event==='home'&&s.work)candidates.push(...(day>=7?[21]:[]),...(s.visits>=2?[22]:[]),15,25,26)
  if(next&&!s.seen.includes(next))candidates.unshift(next)
  const prompt=candidates.find(k=>!s.answers[k]&&!s.seen.includes(k)&&
   (k<38||s.teacher<1)&&(!(k>=38&&k<=42)||ctx.rate===100&&ctx.v&&!s.answers[4]?.picks.some(x=>x>0))&&(k!==44||ctx.term))
  if(!prompt)return json({prompt:null})
  a.count++;a.previous=now
  if(prompt>=38)s.teacher++
  if(ctx.v)s.passages.push(keyFor(ctx))
  s.seen.push(prompt)
  return json({prompt,...status50(s)})
 }else return fail()
 return json(status50(s))
}
export function report50(records){
 const forms=[],marks=[]
 let count=0
 for(const s of records){
  const entries=Object.values(s?.answers||{})
  if(entries.some(a=>a.kind==='ok')||s?.marks.length)count++
  forms.push(...entries);marks.push(...s?.marks||[])
 }
 // Pas d’identifiant de compte ni d’ordre commun entre les réponses des élèves.
 return {count,forms:forms.sort((a,b)=>a.n-b.n||String(a.picks).localeCompare(String(b.picks))||a.note.localeCompare(b.note)),marks:marks.sort((a,b)=>a.ctx.v-b.ctx.v||a.ctx.t-b.ctx.t)}
}
