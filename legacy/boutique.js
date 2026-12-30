const shopNames=['Valoriser son stage sur le CV','Rebondir après un 6/20','Planifier ses révisions à J−30']
const shopText=['Transforme une mission de stage en une ligne de CV et prépare un exemple pour l’entretien.','Choisis une remarque sur ta copie et transforme-la en action pour le prochain devoir.','Répartis les matières sur trente jours et garde du temps pour les derniers ajustements.']
const shopIcon=['M6 3h8l5 5v13H5V3h1 M14 3v6h5 M9 13h6 M9 17h4','M3 19h18 M4 15l5-6 4 4 7-9 M14 4h6v6','M3 5h18v16H3z M7 3v5 M17 3v5 M3 11h18 M8 16l2 2 5-5']
let offers={}
function shop(){
 const {points,credits,spent,balance,purchases}=state
 const rest=scoreText(10-points%10)
 const cards=shopNames.map((name,i)=>{
  const id=String(i+1),price=offers[id],owned=purchases.some(p=>p.item===id)
  const film=owned?'<a class="btn" href="/formation-'+id+'.mp4" target="_blank" rel="noopener">Voir ma vidéo ↗</a>':
   !price?'<span>Vidéo de 10 min en préparation</span>':
   price>balance?'<span>Vidéo · '+price+' crédits<br>Il te manque '+(price-balance)+' crédits.</span>':
   btn('buy','Vidéo · '+price+' crédits','','data-i="'+id+'"')
  return '<article class="reward"><div class="rewardTitle"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+shopIcon[i]+'"/></svg>'+['Stage','Méthode','Organisation'][i]+'</div><h3>'+name+'</h3><p>'+shopText[i]+'</p><div class="free"><a class="btn" download href="/fiche'+id+'.pdf">Télécharger la fiche ↓</a><small>PDF gratuit</small></div><div class="film">'+film+'</div></article>'
 }).join('')
 root.innerHTML='<section class="shop"><div class="tag">Club CAP CGE</div><h1>Boutique pédagogique</h1>'+
 '<div class="banner row between"><div><div class="tag">Solde disponible</div><div class="price">'+balance+' crédit'+(balance===1?'':'s')+'</div><p>'+credits+' gagnés · '+spent+' dépensés</p></div><div><b>'+scoreText(points)+' points cumulés</b><p>10 points = 1 crédit · Encore '+rest+' pt'+(rest==='1'?'':'s')+' pour le prochain crédit.</p>'+(playing()?'<a href="#accueil">Reprendre mes séances →</a>':btn('game','Participer au jeu'))+'</div></div>'+
 '<h2>Les trois ateliers BTS</h2><p>Les fiches sont gratuites, même sans jouer. Garde tes crédits pour les vidéos de ton choix. Tes points et tes accessoires restent acquis.</p><div class="grid">'+cards+'</div>'+
 (purchases.length?'<h3>Mes achats</h3>'+purchases.map(p=>'<p>'+new Date(p.at).toLocaleDateString('fr-FR')+' · '+shopNames[+p.item-1]+' · '+p.price+' crédits</p>').join(''):'')+
 '<p class="muted">Les masterclasses en direct sont réservées aux gagnants. Elles ne s’achètent pas avec des crédits.</p></section>'
}
async function loadShop(){
 offers={}
 shop()
 try{offers=await api('offers');if(location.hash==='#boutique')shop()}
 catch{notify('Catalogue vidéo indisponible. Les fiches restent gratuites.')}
}
function askFilm(i){
 const price=offers[i]
 if(!price||state.balance<price)return
 popup('Débloquer la vidéo ?','<p>'+shopNames[+i-1]+'</p><p>'+price+' crédits · Solde après achat : '+(state.balance-price)+' crédits.</p>'+btn('confirm','Confirmer le débit','','data-i="'+i+'" data-price="'+price+'"'))
}
async function buyFilm(b){
 b.disabled=true
 try{
  await mutate('buy',{item:b.dataset.i,price:Number(b.dataset.price)})
  modal.close();bar()
  if(location.hash==='#boutique')shop()
  notify('Vidéo disponible dans ta boutique.')
 }catch(err){
  popup('Vérifie ton solde', '<p>'+E(err.message)+'</p><p>Actualise la page avant de réessayer.</p>')
 }
}
