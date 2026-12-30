let pendingQuiz=null,checkingQuiz=null
async function api(url,data){
 let r,j
 try{
  r=await fetch('/'+url,{...(data?{method:'POST',body:JSON.stringify(data),keepalive:true}:{cache:'no-store'}),headers:{...(data?{'Content-Type':'application/json'}:{}),...(db?.account&&url!=='join'?{'X-Cap-Account':db.account}:{})},signal:AbortSignal.timeout(25000)})
  j=await r.json()
 }catch{
  throw Object.assign(new Error('Connexion interrompue. Vérifie ton réseau puis réessaie.'),{network:true})
 }
 if(!r.ok)throw Object.assign(new Error(j.error||(r.status===401||r.status===403?'Accès expiré ou refusé. Ouvre une nouvelle invitation personnelle.':'Enregistrement impossible. Vérifie la page avant de réessayer.')),{network:r.status>=500})
 return j
}
function showNetwork(){
 if(!pendingQuiz)return
 const el=$('#q'+pendingQuiz.id)
 if(!el||el.querySelector('.netWarning'))return
 el.querySelectorAll('button[data-act]').forEach(x=>x.disabled=true)
 const msg=document.createElement('div')
 msg.className='netWarning';msg.setAttribute('role','alert')
 msg.innerHTML='<b>Connexion interrompue</b><p>Vérifions si ta dernière action a été enregistrée avant de continuer.</p>'+betaBtn('recover','Vérifier la sauvegarde')
 el.querySelector('h3').after(msg)
}
async function recoverQuiz(){
 if(!pendingQuiz)return
 if(checkingQuiz)return checkingQuiz
 const current=pendingQuiz
 const task=queue.then(async()=>{
  const latest=await api('state')
  if(current!==pendingQuiz||latest.account!==current.account)return
  state=latest.state
  const answer=state.answers[current.id]
  const saved=current.hint?(answer?.hints.length||0)>=current.step:(answer?.tries.length||0)>=current.attempt
  pendingQuiz=null
  const el=$('#q'+current.id),qs=c?.chapters[chapter]?.questions||[],idx=qs.findIndex(x=>x.id===current.id)
  if(el&&idx>=0)el.outerHTML=question(qs[idx],idx)
  const label=saved?'Action enregistrée. Ta progression est à jour.':'Action non enregistrée. Tu peux réessayer.'
  if($('#save'))$('#save').textContent=label
  bar();notify(label)
 })
 queue=task.catch(()=>{})
 checkingQuiz=task.finally(()=>{checkingQuiz=null})
 return checkingQuiz
}
window.addEventListener('online',()=>{
 if(pendingQuiz)recoverQuiz().catch(e=>notify(e.message))
 if(video?.lastSent===-1)save()
})
window.addEventListener('hashchange',()=>{if(betaDialog?.open)betaDialog.close()})

