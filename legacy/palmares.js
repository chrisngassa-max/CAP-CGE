const periods={general:'Général',jour:'Jour',semaine:'Semaine',video:'Vidéo',collection:'Collection'}
let period='general',rankVideo=1,rankRequest=0
async function showRanks(){
 const request=++rankRequest
 const tab=period,number=rankVideo
 const prefs=db.owner?'<b>Vue professeur</b><div>Seuls les étudiants participants figurent ici.</div>':
 !playing()?'<b>Tu es hors jeu.</b><div>Tu peux consulter les résultats sans participer.</div>'+btn('game','Participer au jeu'):
 state.ranked?'<b>'+E(state.alias)+'</b><div>Ton pseudo et tes scores sont visibles dans le pilote.</div>'+btn('visibility','Me retirer','light','data-show="0"'):
 '<b>Ton score reste privé.</b><div>En participant, tu partages tes scores sous un pseudo automatique. Tu peux te retirer à tout moment.</div>'+btn('visibility','Rejoindre le classement','','data-show="1"')
 root.innerHTML='<section class="ranks"><div class="tag">Club CAP CGE</div><div class="row between"><h1>Classements</h1>'+btn('refreshRank','Actualiser','light')+'</div><div class="rankPrefs">'+prefs+'</div>'+
 '<div class="periods">'+Object.entries(periods).map(([k,t])=>btn('rankTab',t,k===tab?'':'light','data-period="'+k+'" aria-pressed="'+(k===tab)+'"')).join('')+'</div>'+
 (tab==='video'?'<select id="rankVideo" aria-label="Vidéo">'+db.courses.map(x=>'<option value="'+x.number+'" '+(number==x.number?'selected':'')+'>'+x.number+' · '+E(x.title)+'</option>').join('')+'</select>':'')+
 '<div id="ranking" aria-live="polite">Chargement…</div></section>'
 if($('#rankVideo'))$('#rankVideo').onchange=e=>{rankVideo=Number(e.target.value);showRanks()}
 const out=$('#ranking')
 try{
  const {rows,today,start}=await api('ranking',{period:tab,video:number})
  if(request!==rankRequest||!out.isConnected)return
  const date=d=>d.split('-').reverse().join('/')
  const info={general:'Tous les points gagnés, même après une dépense de crédits.',jour:'Le '+date(today)+' depuis minuit, heure de Paris.',semaine:'Depuis le lundi '+date(start)+' à minuit, heure de Paris.',video:'Points cumulés sur la vidéo '+number+'.',collection:'Collection du pilote · Gantelet, drone, visière et propulseur. Un exemplaire tous les 100 points, deux exemplaires successifs du même objet. Seuls les objets distincts comptent.'}
  const mine=rows.find(r=>r.mine)
  const unit=tab==='collection'?' / 4':' pts'
  out.innerHTML='<p>'+info[tab]+'</p>'+
   (mine?'<div class="rankMe">Ma place <strong>'+mine.rank+' sur '+rows.length+'</strong><span>'+scoreText(mine.value)+unit+'</span></div>':'')+
   (rows.length?'<table><thead><tr><th>Rang</th><th>Pseudo</th><th>'+(tab==='collection'?'Objets':'Points')+'</th></tr></thead><tbody>'+rows.map(r=>'<tr class="'+(r.mine?'mine':'')+'"><td>'+r.rank+'</td><td>'+E(r.alias)+(r.mine?' · moi':'')+'</td><td>'+scoreText(r.value)+'</td></tr>').join('')+'</tbody></table>':'<div class="panel">Aucun résultat pour ce classement.</div>')+
   '<p class="muted">Les scores à zéro sont masqués. À égalité, les joueurs partagent la même place.'+(['jour','semaine'].includes(tab)?' Seuls les gains datés depuis l’ouverture des classements comptent.':'')+'</p>'
 }catch{out.textContent='Classement indisponible. Réessaie avec Actualiser.'}
}
async function rankClick(b){
 if(b.dataset.act==='visibility'){
  b.disabled=true
  try{await mutate('participation',{visible:b.dataset.show==='1'})}
  catch(e){notify(e.message);b.disabled=false;return}
 }
 if(location.hash!=='#classements')return
 if(b.dataset.period)period=b.dataset.period
 if(b.dataset.act==='refreshRank')return render()
 return showRanks()
}
