const topicLabels={
 lecon:['Clarté du cours','As-tu pu suivre les explications du cours sans te perdre ?'],
 exemple:['Exemples','L’exemple présenté t’a-t-il aidé à comprendre la notion du cours ?'],
 clarte:['Compréhension ressentie','La notion te paraît-elle plus claire qu’avant cette séance ?'],
 examen:['Préparation au BTS','Vois-tu comment utiliser ce que tu viens de travailler dans une copie de BTS ?'],
 indice:['Indice','Cet indice t’a-t-il aidé à trouver la réponse ?'],
 avatar:['Avatar','Ton personnage te donne-t-il envie de continuer à travailler ?'],
 satisfaction:['Bilan à une semaine','Après une semaine, as-tu envie de continuer à utiliser CAP CGE ?'],
 acces:['Accès','As-tu ouvert ton premier lien dans les 30 minutes sans demander un autre lien ?'],
 cours:['Séance','As-tu réussi à retrouver et lancer la bonne séance sans aide ?'],
 reprise:['Reprise','As-tu retrouvé la bonne séance et le bon moment à quelques secondes près ?'],
 corrige:['Correction','L’explication t’a-t-elle permis de comprendre la bonne réponse ?'],
 jeu:['Jeu','As-tu pu jouer ou continuer sans jouer comme tu le souhaitais ?'],
 retour:['Retour','Entre le deuxième et le septième jour, es-tu revenu de ta propre initiative ?'],
 boutique:['Boutique','As-tu compris ce qui est gratuit et ce qui demande des crédits ?'],
 classement:['Classements','Sais-tu qui peut voir ton score et comment te retirer ?']
}
const betaCategories={lecture:'Lecture vidéo ou son',affichage:'Affichage ou lisibilité',consigne:'Question peu claire',indice:'Indice',correction:'Correction',navigation:'Navigation',points:'Jeu, points ou crédits',connexion:'Connexion ou sauvegarde',autre:'Autre difficulté'}
const betaStages={recu:'Reçu',reproduit:'Reproduit',corrige:'Corrigé',verifie:'Vérifié'}
const betaApi=(action,data={})=>api('beta',{action,...data})
const betaBtn=(action,label,extra='',cls='light')=>'<button type="button" class="'+cls+'" data-beta="'+action+'" '+extra+'>'+label+'</button>'
const flag=(context,topic='',label='Signaler')=>db.owner?'':betaBtn('flag',label,'data-source="'+context+'" data-topic="'+topic+'"','betaLink')
const feedback=(context,topic)=>db.owner?'':('<div class="feedbackLinks">'+flag(context,topic)+betaBtn('opinion','Mon avis','data-topic="'+topic+'"','betaLink')+'</div>')
let betaDialog,testingView=new URLSearchParams(location.search).get('simulation')==='1'?2:0,boardVersion=0
function betaPanel(title,body){
 if(!betaDialog){
  betaDialog=document.createElement('dialog')
  betaDialog.id='feedbackDialog'
  betaDialog.setAttribute('aria-labelledby','feedbackTitle')
  document.body.append(betaDialog)
 }
 betaDialog.innerHTML='<div class="row between"><h2 id="feedbackTitle">'+title+'</h2>'+betaBtn('dismiss','Fermer')+'</div>'+body+'<p class="betaError" role="alert"></p>'
 if(!betaDialog.open)betaDialog.showModal()
 betaDialog.scrollTop=0
}
function reportForm(context){
 const label=context.startsWith('V')?'Question '+context:context.replace('seance-','Séance ')
 betaPanel('Signaler un problème','<p>Emplacement · <b>'+E(label)+'</b></p><form id="issueForm"><label>Quel est le problème ?<select name="category" required><option value="">Choisir une catégorie</option>'+Object.entries(betaCategories).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label><fieldset><legend>Peux-tu continuer ?</legend><label><input type="radio" name="impact" value="gene" required> Oui, avec difficulté</label><label><input type="radio" name="impact" value="blocage"> Non, je suis bloqué</label></fieldset><p class="muted">Le professeur recevra la date, l’emplacement, le problème et son impact, sans ton nom ni ta réponse. Ces données restent liées à ton compte pendant 30 jours maximum.</p><button>Envoyer le signalement</button></form>')
 const form=betaDialog.querySelector('form'),nonce=crypto.randomUUID()
 form.onsubmit=async e=>{
  e.preventDefault()
  const send=form.querySelector('button')
  if(send.disabled)return
  send.disabled=true
  try{
   await betaApi('issue',{context,nonce,...Object.fromEntries(new FormData(form))})
   if(form.isConnected&&betaDialog.open)betaPanel('Signalement envoyé','<p>Merci. Tu peux reprendre ton activité.</p>')
  }catch(err){send.disabled=false;if(form.isConnected)betaDialog.querySelector('.betaError').textContent=err.message}
 }
}
function topicPrompt(info,key){
 const [title,prompt]=topicLabels[key]
 if(info.seen.includes(key))return '<p>Ton choix a déjà été pris en compte pour ce thème.</p>'
 return '<h3>'+title+'</h3><p>'+prompt+'</p><div class="row">'+['Oui','En partie','Non','Passer'].map((t,i)=>betaBtn('vote',t,'data-topic="'+key+'" data-choice="'+i+'" data-wave="'+info.wave+'"',i===0?'':'light')).join('')+'</div>'
}
function consentOffer(){
 return '<p>Ton avis nous aide à améliorer les cours et le site. Tu peux commenter les extraits, marquer un instant et donner ton avis sur des offres fictives, sans paiement. Nous conservons le passage, le minutage et la vitesse utiles à ton retour. Évite les noms et coordonnées. Le professeur verra chaque résultat dès la première réponse, sans ton nom. Dans un petit groupe, il pourrait te reconnaître.</p><p>Tes choix restent liés à ton compte pendant 30 jours maximum. Tu peux passer une question ou retirer ton accord dans « Mon avis », sans effet sur tes points.</p><div class="row">'+betaBtn('agree','J’accepte de participer','','')+betaBtn('decline','Continuer sans participer')+'</div>'
}
function consentHome(){
 pulseClear()
 c=null
 $('#nav').innerHTML=''
 root.innerHTML='<section class="betaPulse" id="consentGate"><h1>Bienvenue sur CAP CGE</h1>'+consentOffer()+'</section>'
}
async function opinions(key){
 const info=await betaApi('info')
 if(!key)key='acces'
 let body=info.test?'<p class="tag">Essai technique · hors statistiques élèves</p>':''
 if(info.open){
  body+='<p>Facultatif et sans effet sur tes points. Le professeur voit les résultats dès le premier avis, sans nom. Tes choix restent liés à ton compte pendant 30 jours maximum.</p>'+studyMenu(info)
 }else if(info.invited)body+=consentOffer()
 else body+='<p>Les questionnaires sont fermés. Tu peux toujours signaler un problème.</p>'
 if(!info.test&&info.decision===true)body+='<hr>'+betaBtn('withdraw','Retirer mon accord et effacer mes avis')
 if(info.open)body+='<hr>'+betaBtn('silence',info.muted?'Réactiver les questions automatiques':'Désactiver les questions automatiques','data-muted="'+info.muted+'"')
 if(info.started||info.reports||info.seen.length)body+='<hr>'+betaBtn('erase','Supprimer mes avis et signalements')
 betaPanel('Mon avis',body)
}
async function betaBoard(action='dashboard',args={}){
 if(!db?.owner||location.hash!=='#suivi')return
 const version=++boardVersion
 const data=await betaApi(action,args)
 if(version!==boardVersion||location.hash!=='#suivi')return
 const {issues,results,count}=data.groups[+testingView]||{issues:[],results:{},count:0}
 const open=issues.filter(x=>x.stage!=='verifie')
 const cards=Object.entries(results).map(([k,arr])=>{
  const [label,question]=topicLabels[k]
  const n=arr?.slice(0,3).reduce((a,b)=>a+b,0)||0
  return '<div class="resultCard"><b>'+label+'</b><p>'+question+'</p>'+(!n?'<small>Aucune réponse · Passer '+arr[3]+'</small>':'<div class="dist"><i style="width:'+100*arr[0]/n+'%"></i><i style="width:'+100*arr[1]/n+'%"></i></div><small>Oui '+arr[0]+' · En partie '+arr[1]+' · Non '+arr[2]+' · Passer '+arr[3]+'</small>')+'</div>'
 }).join('')
 const line=x=>'<div class="caseRow"><div><small>'+x.day.split('-').reverse().join('/')+' · '+E(x.context.replace('seance-','Séance '))+'</small><br><b>'+betaCategories[x.category]+'</b> · <span class="'+x.impact+'">'+(x.impact==='blocage'?'Bloquant':'Gênant')+'</span></div><select aria-label="Statut du signalement" data-issue="'+x.id+'" data-previous="'+x.stage+'">'+Object.entries(betaStages).map(([k,v])=>'<option value="'+k+'" '+(x.stage===k?'selected':'')+'>'+v+'</option>').join('')+'</select></div>'
 root.innerHTML='<section class="betaBoard"><a href="#accueil">← Mes séances</a><div class="row between"><h1>Suivi bêta</h1>'+betaBtn('refresh','Actualiser')+'</div><div class="row">'+['Élèves','Tests techniques','Simulation · 10 comptes'].map((t,i)=>betaBtn('switch',t,'data-n="'+i+'" aria-pressed="'+(i===+testingView)+'"',i===+testingView?'':'light')).join('')+'</div>'+
 '<div id="report50"></div>'+(testingView===2?'':'<div class="betaNotice">'+(testingView?'Pilote A et Pilote B · résultats exclus du bilan élèves. Questionnaires de test toujours ouverts.':'Questionnaires élèves '+(data.open?'ouverts':'fermés')+'. Les signalements restent possibles. '+betaBtn('toggle',data.open?'Suspendre':'Ouvrir les questionnaires','data-open="'+(!data.open)+'"'))+'</div>'+
 '<div class="betaStats">'+[[open.length,'À traiter'],[open.filter(x=>x.impact==='blocage').length,'Blocages ouverts'],[issues.length-open.length,'Vérifiés'],[count,'Ancien questionnaire']].map(([n,t])=>'<div><strong>'+n+'</strong>'+t+'</div>').join('')+'</div>'+
 '<h2>Signalements</h2>'+(issues.length?issues.sort((a,b)=>Number(a.stage==="verifie")-Number(b.stage==="verifie")||b.impact.localeCompare(a.impact)*-1||b.day.localeCompare(a.day)).map(line).join(''):'<p>Aucun signalement pour ce groupe.</p>')+
 '<details><summary>Ancien questionnaire · 15 thèmes</summary><p>Réponses déclarées, hors choix « Passer ». '+(testingView?'':'Résultats dès le premier avis avec accord, sans nom. Le petit effectif peut permettre une identification. ')+'Conservation de 30 jours.</p><div class="betaGrid">'+cards+'</div></details>')+'</section>'
 renderReport50(data.reports[+testingView],testingView===2)
}
document.addEventListener('change',async e=>{
 const b=e.target
 if(!b.dataset.issue)return
 b.disabled=true
 try{await betaBoard('status',{id:b.dataset.issue,previous:b.dataset.previous,stage:b.value})}
 catch(err){b.value=b.dataset.previous;notify(err.message);b.disabled=false}
})
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-beta]')
 if(!b||b.disabled)return
 const {beta,source,topic,choice,wave,n,open}=b.dataset
 b.disabled=true
 try{
  if(['agree','decline','withdraw'].includes(beta)){
   if(beta==='withdraw'&&!confirm('Effacer tes avis et arrêter les questionnaires ? Tes signalements et tes cours restent disponibles.'))return
   await betaApi('consent',{yes:beta==='agree'})
   betaDialog?.close();pulseClear();await render()
  }
  if(beta==='dismiss')betaDialog.close()
  if(beta==='flag'){video?.pause();reportForm(source)}
  if(beta==='opinion'){video?.pause();await opinions(topic)}
  if(beta==='reload')location.reload()
  if(beta==='silence'){
   await betaApi('pulse',{event:b.dataset.muted==='true'?'resume':'mute',ready:false})
   pulseClear()
   betaDialog.close()
   notify(b.dataset.muted==='true'?'Questions réactivées.':'Questions automatiques désactivées.')
  }
  if(beta==='vote'){
   await betaApi('survey',{topic,choice:+choice,wave:+wave})
   if(b.isConnected&&betaDialog.open)betaPanel('Mon avis','<p>'+(choice==='3'?'Question passée.':'Merci pour ton avis.')+'</p>')
  }
  if(beta==='erase'&&confirm('Supprimer tes avis et signalements ? Ta progression reste intacte.')){
   await betaApi('erase');betaDialog.close();await render();notify("Avis supprimés.");return
  }
  if(beta==='switch'){testingView=Number(n);history.replaceState(null,'',location.pathname+(testingView===2?'?simulation=1':'')+'#suivi');await betaBoard()}
  if(beta==='refresh')await betaBoard()
  if(beta==='toggle'&&confirm(open==='true'?'Ouvrir les questionnaires facultatifs à tous les comptes étudiants informés ?':'Suspendre les questionnaires pour les élèves ?'))await betaBoard('toggle',{open:open==='true'})
  if(beta==='recover')await recoverQuiz()
 }catch(err){
  if(betaDialog?.open)betaDialog.querySelector('.betaError').textContent=err.message
  else notify(err.message)
 }finally{b.disabled=false}
})
