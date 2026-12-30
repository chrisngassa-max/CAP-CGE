function renderReport50(report,sim){
 const box=document.querySelector('#report50')
 const {forms,marks,count}=report,ok=forms.filter(r=>r.kind==='ok')
 const by=n=>ok.filter(r=>r.n===n)
 const bars=(arr,total)=>arr.map(([k,v])=>'<div class="bar50"><span>'+E(k)+'</span><meter min="0" max="'+Math.max(1,total)+'" value="'+v+'"></meter><b>'+v+'</b></div>').join('')
 const tally=n=>options50(n).map((text,i)=>[text,by(n).filter(r=>r.picks.includes(i)).length])
 const top=n=>tally(n).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3)
 const tops=n=>top(n).map(([label,v])=>label+' ('+v+'/'+by(n).length+')').join(' · ')||'En attente'
 const money=x=>(x/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'})
 const grades=n=>{
  if(n!==34)return bars(tally(n),by(n).length)
  return [0,1].map((id)=>{
   const list=by(34).filter(x=>x.offer===id),values=list.map(x=>x.amount).filter(a=>a!==null).sort((a,b)=>a-b)
   return '<p><b>'+['Méthode seule','Méthode + thème'][id]+'</b> · '+values.length+' montants</p><p>'+(values.length?values.map(money).join(' · '):'Aucun montant')+'</p><small>'+ (list.length-values.length)+' sans montant déclaré</small>'
  }).join('')
 }
 const link=ctx=>ctx.v?'<a href="#seance-'+ctx.v+'" data-listen="'+ctx.t+'">'+place50(ctx)+'</a>':''
 const card=n=>'<div class="resultCard"><small>'+surveyId(n)+' · '+by(n).length+' avis</small><h3>'+label50[n-1]+'</h3>'+grades(n)+'</div>'
 const total=new Set(ok.map(x=>x.n)).size
 const issueMarks=marks.filter(x=>x.effect===1)
 const freq=motifs50.map((m,i)=>[m,issueMarks.filter(x=>x.reason===i).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])
 const marked=marks.map(m=>'<div class="line50">'+link(m.ctx)+' · '+effects50[m.effect]+' · <b>'+motifs50[m.reason]+'</b> '+E(m.note)+'</div>').join('')
 const profiles=sim?'<details><summary>Parcours des dix comptes fictifs</summary>'+report.profiles.map(x=>'<div class="line50"><b>'+E(x.name)+'</b> · '+E(x.path)+' · '+x.visits+' visites · '+x.answers+' réponses · '+E(x.decision)+'</div>').join('')+'</details>':''
 const heading=sim?'Simulation · données fictives':'Questionnaire • 50 fiches'
 box.innerHTML='<div class="intro50"><h2>'+heading+'</h2><p>'+(sim?'Dix comptes de test isolés. Parcours programmés, temps accéléré. Aucun achat ni résultat d’élève.':'Réponses volontaires, sans nom. Un petit effectif peut permettre une identification. Conservation de 30 jours maximum.')+'</p></div>'+
 '<div class="betaStats">'+[[count,'Comptes répondants'],[ok.length,'Réponses'],[total+'/50','Fiches renseignées'],[marks.length,'Repères vidéo']].map(([n,t])=>'<div><strong>'+n+'</strong>'+t+'</div>').join('')+'</div>'+
 profiles+'<div class="row tabs50">'+['Synthèse','Ma prestation vidéo','Achat et tarifs','Les 50 questions'].map((x,i)=>'<button data-panel="'+i+'">'+x+'</button>').join('')+'</div><div id="view50"></div>'
 const dest=box.querySelector('#view50')
 function prompt(n){
  const sample=by(n).filter(x=>x.ctx.v).slice(0,3).map(x=>'V'+x.ctx.v+' P'+x.ctx.p+' '+clock(x.ctx.t)).join(', ')
  const txt=(sim?'Données fictives, aucune décision réelle. ':'')+'CAP CGE · '+label50[n-1]+' · '+by(n).length+' avis. '+(n===34?'Analyser les montants par offre séparément.':tops(n))+'. Mon analyse pédagogique [à compléter]. Vérifier le contexte '+(sample||'[séance, passage]')+' et la version [à préciser]. '+grille50[n-1][4]+' Distinguer les faits et une autre cause plausible. Proposer une seule amélioration vérifiable et le retest associé, sans inférer de ventes ou de progression scolaire. Attendre ma validation.'
  return '<label class="note50">Prompt à compléter · sans commentaires bruts<textarea rows="6">'+E(txt)+'</textarea></label>'
 }
 function detail(n){
  const all=forms.filter(x=>x.n===n),rows=by(n)
  return '<details class="item50"><summary>'+surveyId(n)+' · '+label50[n-1]+' · '+rows.length+' avis</summary><p>'+E(grille50[n-1][2])+'</p><small>'+all.filter(x=>x.kind==='pass').length+' passés · '+all.filter(x=>x.kind==='na').length+' non concernés</small>'+grades(n)+
  rows.filter(x=>x.note||x.ctx.v).map(x=>'<p class="line50">'+link(x.ctx)+(x.ctx.rate?' · ×'+x.ctx.rate/100:'')+' · '+E(x.ctx.term)+' '+E(x.picks.map(i=>options50(n)[i]).join(' + '))+' '+E(x.note)+'</p>').join('')+
  '<p><b>Vérification proposée</b> · '+E(grille50[n-1][4])+'</p>'+(rows.length?prompt(n):'')+'</details>'
 }
 const details=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>detail(lo+i)).join('')
 const grid=ids=>'<div class="betaGrid">'+ids.map(card).join('')+'</div>'
 function panel(i){
  box.querySelectorAll('[data-panel]').forEach(x=>{x.className=+x.dataset.panel===i?'':'light';x.setAttribute('aria-pressed',+x.dataset.panel===i)})
  if(i===0)dest.innerHTML='<h2>À examiner</h2>'+(!ok.length&&!marks.length?'<p>En attente des premiers retours.</p>':
   '<div class="summary50"><p><b>Explications</b> · '+E(tops(7))+'</p><p><b>Repères gênants</b> · '+(freq.map(x=>x.join(' × ')).join(' · ')||'Aucun')+'</p><p><b>Leviers</b> · '+E(tops(29))+'</p><p><b>Freins</b> · '+E(tops(30))+'</p><p><b>Changements demandés</b> · '+E(tops(32))+'</p></div>'+grid([11,39,32,35])+'<p>Les choix multiples peuvent dépasser le nombre de répondants. Les intentions ne mesurent pas les ventes.</p>')
  if(i===1)dest.innerHTML='<h2>Ma prestation vidéo</h2><p>Un signal indique où réécouter. Vérifie le son et la vitesse avant de changer ta diction.</p>'+grid([38,39,40,41])+'<h3>Passages à réécouter</h3>'+(marked||'<p>Aucun repère.</p>')+'<h3>Conseils de tournage à vérifier</h3>'+freq.slice(0,3).map(([s])=>'<p><b>'+s+'</b> · '+E(grille50[[4,38,39,40,41,43,46,8,7,50][motifs50.indexOf(s)]-1][4])+'</p>').join('')+details(38,50)
  if(i===2)dest.innerHTML='<h2>Essai gratuit et décision déclarée</h2><p>Prix libres avant les offres. Montants en une fois. La masterclass est indépendante. Aucune transaction.</p>'+grid([28,35,29,30,32,34,36,37])+details(25,37)
  if(i===3)dest.innerHTML='<h2>Les 50 questions</h2><p>Ouvre une ligne pour voir la répartition, les retours et la consigne de révision.</p>'+details(1,50)
 }
 box.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>panel(+b.dataset.panel))
 panel(0)
}
let seek50
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-listen]')
 if(a)seek50={hash:a.hash,time:+a.dataset.listen}
})
