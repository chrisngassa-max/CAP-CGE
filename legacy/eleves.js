const students=(action,extra={})=>api('students',{action,...extra})
async function showStudents(){
 if(!db?.owner)return
 const rows=await students('list')
 if(location.hash!=='#etudiants')return
 root.innerHTML='<a class="navback" href="#accueil">← Mes séances</a><div class="tag">Espace professeur</div><h1>Comptes étudiants</h1>'+
 '<form class="panel" id="createStudent"><label for="alias"><b>Nouveau pseudonyme</b></label><p class="muted">Utilise un alias sans nom de famille ni adresse e-mail.</p><div class="row"><input id="alias" placeholder="Ex. Alba 12" required minlength="2" maxlength="40" autocomplete="off"><button>Créer le compte</button></div></form>'+
 '<p>'+rows.length+' compte'+(rows.length===1?'':'s')+' · '+rows.filter(x=>x.active).length+' actifs</p>'+
 '<div class="studentList">'+rows.map(x=>'<section class="panel" data-student="'+x.id+'"><div class="tag">'+(x.active?x.pending?'Invitation en attente':'Actif':'Suspendu')+'</div><h3>'+E(x.name)+'</h3>'+
 '<p>'+ (x.completed||0)+' questions terminées · '+(x.correct||0)+' réussies · '+scoreText(x.points||0)+' pts</p>'+
 '<p class="muted">'+(x.updated?'Dernière activité le '+new Date(x.updated).toLocaleString('fr-FR'):'Aucune activité')+(x.last?' · Séance '+E(x.last.slice(7)):'')+'</p>'+
 '<div class="row">'+(x.active?'<button data-st="issue">'+(x.pending?'Remplacer le QR':'Inviter')+'</button>'+(x.pending?'<button class="light" data-st="cancel">Annuler le QR</button>':'')+'<button class="light" data-st="suspend">Suspendre</button>':'<button data-st="activate">Réactiver</button><button class="line" data-st="delete">Supprimer</button>')+
 '<button data-st="export" class="line">Exporter</button></div></section>').join('')+'</div>'
 const form=$('#createStudent')
 form.onsubmit=async e=>{
  e.preventDefault();const button=form.querySelector('button');button.disabled=true
  try{const name=$('#alias').value.trim();const {id}=await students('create',{name});await showStudents();notify('Compte créé. Choisis Inviter pour afficher le QR.');document.querySelector('[data-student="'+id+'"]')?.scrollIntoView({block:'center'})}
  catch(error){notify(error.message)}finally{button.disabled=false}
 }
 for(const button of root.querySelectorAll('[data-st]'))button.onclick=async()=>{
  const id=button.closest('[data-student]').dataset.student,x=rows.find(y=>y.id===id),action=button.dataset.st
  button.disabled=true
  try{
   if(action==='suspend'&&!confirm('Déconnecter tous les appareils de '+x.name+' ? La progression sera conservée.'))return
   if(action==='delete'&&prompt('Suppression définitive de la progression. Saisis le pseudonyme pour confirmer.')!==x.name)return
   if(action==='issue'&&x.pending&&!confirm('Remplacer le code précédent de '+x.name+' ?'))return
   const response=await students(action,{id,confirm:action==='delete'?x.name:undefined})
   if(action==='export'){
    const a=document.createElement('a');a.download='CAP-CGE-'+x.name+'.json'
    a.href=URL.createObjectURL(new Blob([JSON.stringify(response,null,2)],{type:'application/json'}));a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);return
   }
   if(action==='issue'){
    const link=location.origin+'/#join='+response.token
    const code=qrcode(0,'M');code.addData(link);code.make()
    popup('Invitation de '+E(x.name),'<div class="studentQR">'+code.createSvgTag({cellSize:5,margin:20,scalable:true})+'</div><p>À scanner sur l’appareil de cet étudiant. Usage unique, valable 30 minutes. Ne partage ce lien qu’avec lui.</p><input id="inviteLink" readonly aria-label="Lien privé" value="'+E(link)+'"><button id="copyLink">Copier le lien</button>')
    $('#copyLink').onclick=async()=>{try{await navigator.clipboard.writeText(link);$('#copyLink').textContent='Lien copié'}catch{$('#inviteLink').select()}}
   }
   await showStudents()
  }catch(error){notify(error.message)}finally{button.disabled=false}
 }
}
modal.addEventListener('close',()=>{if($('#inviteLink'))modal.replaceChildren()})

