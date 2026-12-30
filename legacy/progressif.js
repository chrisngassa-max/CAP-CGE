// Une sollicitation passive dans le flux. Aucune lecture n’est interrompue.
let pulseChain=Promise.resolve(),pulseTimer,pulsePage=0,pulseBlocked=false
function pulseClear(){
 clearTimeout(pulseTimer);pulseTimer=null
 document.querySelector('.betaPulse')?.remove()
}
function canOffer(){
 return db&&!db.owner&&!document.hidden&&!modal.open&&!betaDialog?.open&&!pendingQuiz&&
  (!video||video.paused&&!video.seeking)&&!document.querySelector('.betaPulse,.revised[aria-busy],.netWarning,.revised .inlineError,.revised [data-act=retry],.revised .clue,.revised button[aria-pressed=true]:not(:disabled)')
}
function pulseEvent(event,show=false,anchor=null,pool=[],ctx=ctx50()){
 if(!db?.surveys||db.owner||pulseBlocked)return
 const page=pulsePage,account=db.account
 pulseChain=pulseChain.then(async()=>{
  if(account!==db?.account||pulseBlocked)return
  const ready=show&&page===pulsePage&&canOffer()&&(!anchor||anchor.isConnected)
  const data=await betaApi('ask50',{wave:db.wave50,event,ready,pool,ctx})
  if(!data.prompt||!ready||page!==pulsePage||account!==db?.account||!canOffer()||(anchor&&!anchor.isConnected))return
  const box=document.createElement('aside')
  box.className='betaPulse';box.setAttribute('aria-label','Avis facultatif')
  if(anchor?.tagName==='SECTION')anchor.append(box)
  else if(anchor)anchor.after(box)
  else (root.querySelector('h1')||root.firstElementChild).after(box)
  drawForm50(box,data.prompt,{...data,wave:db.wave50},ctx,true)
 }).catch(()=>{})
}
function pulseLater(event,anchor,delay=1600,pool=[],ctx=ctx50()){
 clearTimeout(pulseTimer)
 if(event==='avatar'){event='game';pool=[17,18]}
 pulseTimer=setTimeout(()=>{pulseTimer=null;pulseEvent(event,true,anchor,pool,ctx)},delay)
}
let leftLesson50=false
function pulsePageReady(){
 if(!db||db.owner)return
 pulseClear();pulsePage++
 if(location.hash==='#boutique')pulseLater('shop',null,5000,[19])
 else if(location.hash==='#classements')pulseLater('rank',null,5000,[20])
 else if(!c) pulseLater('home',null,1800,leftLesson50?[15,16,50]:[])
 leftLesson50=!!c
}
function attachPulse(v){
 if(!db.surveys||db.owner)return
 let last=0,watched=0,heartbeat=0,clean=0,prior=0,rewound=false,normal=0,mark=null
 const captions=v.textTracks[0]
 if(captions?.mode==='disabled')captions.mode='hidden'
 const saved=state.progress?.[c.id]||0
 const b=document.createElement('button')
 b.textContent='Marquer ce moment';b.className='light';b.type='button';b.id='mark50'
 v.parentElement.querySelector('.row').append(b)
 b.onclick=()=>{
  pulseClear()
  if(mark){mark=null;b.textContent='Marquer ce moment';return}
  if(v.paused)markPanel50(ctx50(),v)
  else{mark=ctx50();b.textContent='Annuler le repère · '+clock(mark.t);notify('Repère en attente de ta prochaine pause.')}
 }
 v.addEventListener('play',()=>{pulseClear();last=performance.now()})
 v.addEventListener('seeking',()=>{if(v.currentTime<prior-3)rewound=true;last=0;normal=0;clean=0;pulseClear()})
 v.addEventListener('seeked',()=>{if(!v.paused)last=performance.now()})
 v.addEventListener('timeupdate',()=>{
  const now=performance.now()
  if(last&&!v.seeking&&v.readyState>=2&&!document.hidden&&!v.paused){
   const delta=Math.min(1000,now-last)
   watched+=delta;clean+=delta
   normal=v.playbackRate===1&&!v.muted&&v.volume>0?normal+delta:0
   if((!heartbeat&&watched>=2000)||watched-heartbeat>=240000){heartbeat=watched;pulseEvent('course')}
  }
  prior=v.currentTime;last=now
 })
 for(const ev of ['volumechange','ratechange'])v.addEventListener(ev,()=>{normal=0})
 v.addEventListener('pause',()=>{
  if(video!==v||v.seeking||!v.isConnected)return
  if(mark){const x=mark;mark=null;b.textContent='Marquer ce moment';markPanel50(x,v);return}
  if(watched<3000||clean<2000)return
  const ctx=ctx50(),pool=[]
  if(saved>5&&Math.abs(ctx.t-saved)<120)pool.push(14)
  if(rewound)pool.push(6)
  if(watched<25000)pool.push(1)
  if(v.textTracks[0]?.mode==='showing')pool.push(5)
  if(normal>=20000&&ctx.rate===100){
   const ids=[38,39,40,41,42],off=(ctx.v+ctx.p-2)%5
   pool.push(...ids.slice(off),...ids.slice(0,off))
  }
  if(ctx.v===15&&ctx.t>=1311&&ctx.t<=1340&&clean>=10000){ctx.term='interprétation';pool.unshift(44)}
  const excerpt=Array.from(captions?.cues||[]).filter(x=>x.endTime>ctx.t-Math.min(60,clean/1000)&&x.endTime<=ctx.t).map(x=>x.text).join(' ').toLowerCase()
  if(/par exemple|prenons l.exemple/.test(excerpt))pool.unshift(8)
  if(/passons|étape suivante|deuxième point/.test(excerpt))pool.unshift(43)
  if(/je répète|je reprends|encore une fois/.test(excerpt))pool.unshift(45)
  if(/parenthèse|digression/.test(excerpt))pool.unshift(46)
  if(/je vais vous montrer|voici comment/.test(excerpt))pool.unshift(47)
  if(/à vous de|essayez de/.test(excerpt))pool.unshift(48)
  if(/erreur fréquente|ne confondez|cette erreur/.test(excerpt))pool.unshift(49)
  if(ctx.t<150)pool.push(2)
  if(v.playbackRate!==1)pool.push(23)
  pool.push(7,3,4,12,23,1)
  pulseLater('pause',v.parentElement,1600,pool,ctx)
  rewound=false
 })
}
const seenHint50=new Set()
function quizMilestone(id,hint){
 pulseClear()
 if(hint){seenHint50.add(id);return}
 if(!state.answers[id]?.complete)return
 const ctx={...ctx50(),q:id}
 pulseEvent('review',false,null,[],ctx)
 pulseLater('review',document.getElementById('q'+id),3500,seenHint50.has(id)?[10,11,9]:[11,9,13,12],ctx)
}
let lastInteraction=0
document.addEventListener('click',e=>{
 if(db&&!db.owner&&Date.now()-lastInteraction>60000){lastInteraction=Date.now();pulseEvent('active')}
 if(e.target.closest('[data-act=choose],[data-act=hint],[data-act=jump],[data-act=game],[data-beta=opinion],[data-beta=flag]'))pulseClear()
 if(e.target.closest('a[href$=".pdf"]'))pulseLater('pdf',null,4000,[24])
},true)
window.addEventListener('hashchange',()=>{pulsePage++;pulseClear()})

