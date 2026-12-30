const surveyId=n=>String(n).padStart(2,'0')
function ctx50(){
 return {v:c?.number||0,p:c?chapter+1:0,t:Math.floor(video?.currentTime||0),rate:video&&!video.muted&&video.volume>0?Math.round(video.playbackRate*100):0,q:'',term:''}
}
const place50=x=>x?.v?'Séance '+x.v+' · P'+x.p+' · '+clock(x.t)+(x.q?' · '+E(x.q):''):''
const note50='<label class="note50">Précision facultative, sans nom ni coordonnées<textarea name="note" rows="2" maxlength="240" placeholder="Un exemple concret…"></textarea></label>'
const answerBtns='<div class="row"><button type="submit">Envoyer</button><button type="button" class="light" data-skip="na">Non concerné</button><button type="button" class="light" data-skip="pass">Passer</button></div><p role="alert" class="betaError"></p>'
function studyMenu(info){
 const s=info.study
 const btn=n=>'<button class="light" data-fiche="'+n+'">'+surveyId(n)+' · '+E(label50[n-1])+'</button>'
 const list=(name,lo,hi)=>{
  let items=[]
  for(let n=lo;n<=hi;n++)if(!s.done.includes(n)&&!buy50.includes(n))items.push(btn(n))
  return items.length?'<details><summary>'+name+'</summary><div class="row">'+items.join('')+'</div></details>':''
 }
 return '<p>'+s.done.length+' fiches traitées · '+s.marks+' repères. Choisis uniquement un sujet que tu as pu observer.</p>'+
 (s.next?'<p>Continuer le bilan gratuit · aucun achat</p>'+btn(s.next):!s.done.includes(37)?'<small>Le bilan d’achat est proposé à partir de la deuxième visite après un passage travaillé et un corrigé consulté.</small>':'')+
 (!s.done.includes(30)&&s.work&&s.next!==30?'<details><summary>Je m’arrête ici</summary>'+btn(30)+'</details>':'')+
 list('Cours et exercices',1,13)+list('Parcours, jeu et supports',14,24)+(c?list('Prestation du professeur',38,50):'<p>Pour commenter la voix du professeur, ouvre la séance concernée puis « Mon avis ».</p>')+list('Découverte de CAP CGE',25,26)
}
function drawForm50(host,n,info,ctx,inline=false){
 const max=limit50(n),choices=options50(n),money=n===34
 const title=grille50[n-1][2].replace('« [terme du passage] »',ctx.term?'« '+ctx.term+' »':'que tu as repéré')
 const offer=money?'<p>'+E(options50(33)[info.offer])+'</p>':''
 host.innerHTML='<form class="f50" data-n="'+n+'"><small>'+surveyId(n)+' · '+E(label50[n-1])+' &nbsp; '+place50(ctx)+'</small>'+
 (buy50.includes(n)?'<p>Ton accès reste gratuit. Aucun paiement ne sera demandé. Ta réponse ne change ni tes notes ni tes points.</p>':'')+offer+
 '<h3>'+E(title)+'</h3>'+(n===44&&!ctx.term?'<label>Terme du passage<input name="term" maxlength="60"></label>':'')+
 '<small>'+(max===1?'Un choix':max===12?'Plusieurs choix possibles':'Jusqu’à '+max+' choix')+'</small>'+
 choices.map((v,i)=>'<label class="pick50"><input type="'+(max===1?'radio':'checkbox')+'" name="pick" value="'+i+'"><span>'+E(v)+'</span></label>'+(!i&&money?'<input type="text" name="amount" inputmode="decimal" aria-label="Montant en euros" placeholder="Montant en euros, zéro possible">':'')).join('')+
 note50+answerBtns+'<small>Facultatif · 30 jours maximum · Retrait dans Mon avis</small></form>'
 const f=host.querySelector('form'),err=f.querySelector('.betaError')
 const checked=()=>[...f.querySelectorAll('[name=pick]:checked')]
 f.onchange=e=>{
  let x=e.target
  if(x.name!=='pick'||!x.checked)return
  for(const other of checked())if(other!==x&&(exclusive50(choices[x.value])||exclusive50(choices[other.value])))other.checked=false
  if(checked().length>max){x.checked=false;err.textContent='Maximum '+max+' choix.'}else err.textContent=''
  if(money&&x.value!=='0')f.elements.amount.value=''
 }
 if(money)f.elements.amount.oninput=()=>{f.querySelector('[name=pick]').checked=true}
 async function send(kind){
  if(f.dataset.busy)return
  const picks=kind==='ok'?checked().map(x=>+x.value):[],note=kind==='ok'?f.elements.note.value.trim():''
  if(kind==='ok'&&!picks.length&&n===31&&note)picks.push(0)
  if(kind==='ok'&&!picks.length){err.textContent='Choisis une réponse ou passe la question.';return}
  if(n===31&&picks[0]===0&&!note){err.textContent='Précise ton attente en quelques mots.';return}
  if(n===44&&kind==='ok'){
   ctx.term=f.elements.term?.value.trim()||ctx.term||''
   if(!ctx.term){err.textContent='Indique le terme concerné.';return}
  }
  let amount=null
  if(money&&picks[0]===0){
   const value=f.elements.amount.value.trim().replace(',','.')
   if(!/^\d{1,5}(\.\d{1,2})?$/.test(value)){err.textContent='Indique un montant positif ou nul, avec deux décimales au maximum.';return}
   amount=Math.round(Number(value)*100)
  }
  f.dataset.busy='1'
  try{
   await betaApi('answer50',{wave:info.wave,n,picks,kind,amount,note,ctx})
   if(inline)host.remove()
   else if(f.isConnected){betaDialog.close()}
   notify(kind==='ok'?'Merci pour ton avis.':'Choix enregistré.')
  }catch(e){err.textContent=e.message;delete f.dataset.busy}
 }
 f.onsubmit=e=>{e.preventDefault();send('ok')}
 for(const b of f.querySelectorAll('[data-skip]'))b.onclick=()=>send(b.dataset.skip)
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-fiche]')
 if(!b)return
 try{
  const info=await betaApi('info')
  if(!info.open)return
  betaPanel('Mon avis','<div id="manual50"></div>')
  drawForm50(document.querySelector('#manual50'),+b.dataset.fiche,{...info.study,wave:info.wave},ctx50())
 }catch(err){notify(err.message)}
})
function markPanel50(ctx,v){
 const opts=arr=>arr.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')
 betaPanel('Marquer ce moment','<form class="f50"><b>Séance '+ctx.v+' · <span id="stamp50">'+clock(ctx.t)+'</span></b><label>Instant en secondes<input type="number" min="0" max="'+Math.floor(v.duration||25000)+'" value="'+ctx.t+'" name="time" required></label><label>Expérience<select name="effect" required><option value="">Choisir</option>'+opts(effects50)+'</select></label><label>Motif<select name="reason" required><option value="">Choisir</option>'+opts(motifs50)+'</select></label>'+note50+'<div class="row"><button>Envoyer le repère</button>'+betaBtn('dismiss','Annuler')+'</div></form>')
 const f=betaDialog.querySelector('form')
 f.elements.time.oninput=()=>{document.querySelector('#stamp50').textContent=clock(+f.elements.time.value)}
 f.onsubmit=async e=>{
  e.preventDefault();if(f.dataset.busy)return
  f.dataset.busy='1'
  try{
   const info=await betaApi('info')
   ctx.t=+f.elements.time.value;ctx.p=Math.max(1,c.chapters.findLastIndex(p=>p.start<=ctx.t)+1)
   await betaApi('moment50',{wave:info.wave,ctx,effect:+f.elements.effect.value,reason:+f.elements.reason.value,note:f.elements.note.value.trim()})
   betaDialog.close();notify('Repère enregistré.')
  }catch(err){betaDialog.querySelector('.betaError').textContent=err.message;delete f.dataset.busy}
 }
}
