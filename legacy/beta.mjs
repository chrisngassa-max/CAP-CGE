import {collect50,report50,status50} from './collecte50.mjs'
import simulation50 from './simulation50.mjs'
import {paris} from './palmares.mjs'
import {progressive} from './progressif.mjs'
export const pilot=r=>['Pilote A','Pilote B'].includes(r?.name)
const ttl=30*86400000
const topics=['lecon','exemple','clarte','examen','acces','cours','reprise','corrige','jeu','retour','boutique','classement','indice','avatar','satisfaction']
const issues=['lecture','affichage','consigne','indice','correction','navigation','points','connexion','autre']
const contexts=['accueil','boutique','vestiaire','classements','connexion']
const stages=['recu','reproduit','corrige','verifie']
const validContext=x=>typeof x==='string'&&(contexts.includes(x)||/^seance-([1-9]|[1-3]\d|4[0-4])$/.test(x)||/^V(0[1-9]|[1-3]\d|4[0-4])-[PS]\d\d-(Q)?\d{1,2}$/.test(x))
function read(kv,id,now){
 const key='beta:'+id,old=kv.get(key)||{issues:[],answers:{}}
 const issues=old.issues.filter(x=>x.expires>now)
 const answers=Object.fromEntries(Object.entries(old.answers).filter(([,x])=>x.expires>now))
 const consent=old.consent?.expires>now?old.consent:null
 const auto=old.auto?.expires>now?old.auto:null
 if((!consent&&old.consent)||issues.length!==old.issues.length||Object.keys(answers).length!==Object.keys(old.answers).length||(!auto&&old.auto)){
  if(consent||auto||issues.length||Object.keys(answers).length)kv.put(key,{issues,answers,auto,consent})
  else kv.delete(key)
 }
 return {issues,answers,auto,consent}
}
export function purge(kv,now){
 let next=Infinity
 for(const r of kv.get('roster')||[]){
  const x=read(kv,r.id,now)
  if(x.consent)next=Math.min(next,x.consent.expires)
  if(x.auto)next=Math.min(next,x.auto.expires)
  for(const entry of [...x.issues,...Object.values(x.answers)])next=Math.min(next,entry.expires)
 }
 return Number.isFinite(next)?next:null
}
function prefs(kv,row,record){
 const cfg=kv.get('betaConfig')||{open:false,wave:1}
 const test=pilot(row)
 const decision=test?true:record.consent?.yes===false?false:record.consent?.grid===50?record.consent.yes:null
 return {study:status50(record.auto?.study),test,invited:test||cfg.open,decision,open:test||!!(cfg.open&&decision),wave:test?0:cfg.wave,seen:Object.keys(record.answers),reports:record.issues.length,started:!!record.auto,muted:!!record.auto?.muted}
}
export function surveyStatus(kv,row,now){
 if(!row)return {}
 const info=prefs(kv,row,read(kv,row.id,now))
 return {wave50:info.wave,surveys:info.open,askConsent:info.invited&&info.decision===null}
}
export function beta(kv,row,owner,d,now,json,fail){
 const {action}=d
 const exact=(...keys)=>Object.keys(d).every(k=>k==='action'||keys.includes(k))
 if(owner){
  if(!['dashboard','status','toggle'].includes(action))return fail(403)
  const cfg=kv.get('betaConfig')||{open:false,wave:1}
  if(action==='toggle'){
   if(!exact('open')||typeof d.open!=='boolean')return fail()
   cfg.open=d.open
   kv.put('betaConfig',cfg)
  }else if(action==='status'){
   if(!exact('id','stage','previous')||!stages.includes(d.stage))return fail()
  }else if(!exact())return fail()
  let found=false
  const group=()=>({count:0,issues:[],results:Object.fromEntries(topics.map(t=>[t,[0,0,0,0]]))})
  const groups=[group(),group()],studies=[[],[]]
  for(const r of kv.get('roster')||[]){
   const record=read(kv,r.id,now),g=groups[+pilot(r)]
   if(record.auto?.study)studies[+pilot(r)].push(record.auto.study)
   for(const issue of record.issues){
    if(action==='status'&&issue.id===d.id){
     if(issue.stage!==d.previous&&issue.stage!==d.stage)return json({error:'Statut modifié. Actualise le suivi.'},409)
     issue.stage=d.stage;found=true;kv.put('beta:'+r.id,record)
    }
    const {id,stage,context,category,impact,day}=issue
    g.issues.push({id,stage,context,category,impact,day})
   }
   const answers=Object.entries(record.answers).filter(([,a])=>pilot(r)||a.agreed===true)
   if(answers.some(([,a])=>a.choice!==3))g.count++
   for(const [k,a] of answers)g.results[k][a.choice]++
  }
  if(action==='status'&&!found)return fail(404)
  return json({groups,open:cfg.open,reports:[...studies.map(report50),simulation50]})
 }
 if(!row)return fail(403)
 const record=read(kv,row.id,now),key='beta:'+row.id,info=prefs(kv,row,record)
 if(action==='info'&&exact())return json(info)
 if(action==='consent'){
  if(!info.invited||info.test||!exact('yes')||typeof d.yes!=='boolean')return fail(403)
  if(!d.yes){record.answers={};record.auto=null}
  record.consent={grid:50,yes:d.yes,expires:now+ttl}
  kv.put(key,record)
  return json(prefs(kv,row,record))
 }
 if(action==='erase'&&exact()){
  kv.delete(key)
  return json(prefs(kv,row,{issues:[],answers:{}}))
 }
 if(['ask50','answer50','moment50'].includes(action)){
  const result=collect50(record,d,now,info,json,fail)
  if(result.ok)kv.put(key,record)
  return result
 }
 if(action==='pulse'){
  if(!info.open)return json({prompt:null,open:false})
  if(!exact('event','ready')||typeof d.ready!=='boolean')return fail()
  const result=progressive(record,d,now,info.wave,{limit:4})
  if(!result)return fail()
  if(record.auto)kv.put(key,record)
  return json({...result,open:true})
 }
 if(action==='issue'){
  if(!exact('context','category','impact','nonce')||!validContext(d.context)||!issues.includes(d.category)||!['gene','blocage'].includes(d.impact)||typeof d.nonce!=='string'||!/^([a-f0-9]{8}-)([a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(d.nonce))return fail()
  if(record.issues.some(x=>x.nonce===d.nonce))return json(info)
  if(record.issues.length>=40)return json({error:'Limite atteinte. Contacte ton professeur.'},429)
  record.issues.push({id:crypto.randomUUID(),context:d.context,category:d.category,impact:d.impact,nonce:d.nonce,day:paris(now),stage:'recu',expires:now+ttl})
 }else if(action==='survey'){
  if(!info.open||d.wave!==info.wave)return json({error:'Questionnaires suspendus.'},409)
  if(!exact('topic','choice','wave')||!topics.includes(d.topic)||![0,1,2,3].includes(d.choice))return fail()
  if(record.answers[d.topic]&&record.answers[d.topic].choice!==d.choice)return json({error:'Un choix existe déjà. Actualise la page.'},409)
  record.answers[d.topic]??={choice:d.choice,agreed:info.decision===true,expires:now+ttl}
 }else return fail(403)
 kv.put(key,record)
 return json(prefs(kv,row,record))
}
