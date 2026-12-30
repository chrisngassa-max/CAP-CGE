import {paris} from './palmares.mjs'
const day=86400000
const gap=3*60000
const inactive=30*60000
const milestones=['cours','indice','corrige','avatar','boutique','lecon','exemple','clarte','examen']
const moments=['accueil','pause','bilan','active','mute','resume','later']
const elapsed=(from,now)=>(Date.parse(paris(now))-Date.parse(paris(from)))/day
export function progressive(record,{event,ready},now,wave,{limit}){
 if(!milestones.includes(event)&&!moments.includes(event))return null
 const empty={prompt:null,wave}
 if(!record.auto&&!milestones.includes(event)&&event!=='mute')return empty
 const a=record.auto??={expires:now+30*day,shown:[],pending:[],count:0}
 if(event==='mute'||event==='resume'){
  a.muted=event==='mute'
  return empty
 }
 if(a.muted)return empty
 if(!a.last||now-a.last>=inactive)a.count=0
 if(event!=='later')a.last=now
 else if(!a.last||now-a.last>=inactive)return empty
 if(milestones.includes(event)){
  a.first??=now
  if(!a.pending.includes(event)&&!a.shown.includes(event))a.pending.push(event)
 }
 if(!a.first||!ready||a.count>=limit)return empty
 const age=elapsed(a.first,now)
 const priorities=[]
 if(age>=7)priorities.push(...a.pending.filter(k=>k==='examen'),'satisfaction','retour')
 if(age>=1&&event==='pause')priorities.push('reprise')
 if(event==='bilan')priorities.push(...a.pending.filter(k=>k==='indice'||k==='corrige'))
 if(['boutique','avatar'].includes(event))priorities.push(event)
 if(event==='pause')priorities.push(...a.pending.filter(k=>['lecon','exemple','clarte','examen'].includes(k)))
 priorities.push(...a.pending)
 const prompt=priorities.find(k=>!a.shown.includes(k)&&!record.answers[k])
 if(!prompt)return empty
 if(a.previous&&now-a.previous<gap)return {...empty,retry:gap-(now-a.previous)}
 a.shown.push(prompt)
 a.pending=a.pending.filter(x=>x!==prompt)
 a.previous=now
 a.count++
 return {prompt,wave}
}
