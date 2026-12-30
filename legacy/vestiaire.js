let draft={},chosen=0,section=0
function portraitClub(){
 const old=draft
 draft=state.equipment||{}
 const html=doll(state.avatar)
 draft=old
 return html
}
function game(){
 draft=structuredClone(state.equipment||{})
 chosen=state.avatar??0
 section=0
 closet()
}
function closet(){
 const g=group(chosen),e=stuff(chosen),prices=suitPrices(g),items=g===2?kitNames(e.body):classicNames
 const pts=state.points
 const next=[...prices,...thresholds,...gates].filter(x=>x>pts).sort((a,b)=>a-b)[0]
 const reward=next&&(gates.includes(next)?labels[lists[g][gates.indexOf(next)]]:items[thresholds.indexOf(next)])
 const option=(kind,i,label,on,img='',cost=null)=>{
  const locked=cost>pts
  return btn('wear',img+label+(cost===null?'':'<small>'+cost+' pts · '+(locked?'Bloqué':on?(kind==='suit'?'Portée':'Retirer'):'Équiper')+'</small>'),'','data-kind="'+kind+'" data-n="'+i+'" aria-pressed="'+on+'" '+(locked?'disabled':''))
 }
 const tabs=(list,kind,n)=>'<div class="ctabs">'+list.map((v,i)=>option(kind,i,v,n===i)).join('')+'</div>'
 const blocks=[
 ()=>tabs(styles,'world',g)+'<div class="cgrid">'+names.map((name,i)=>group(i)===g?option('character',i,name,i===chosen,doll(i)):'').join('')+'</div>',
 ()=>'<div class="cgrid">'+prices.map((_,i)=>i).sort((a,b)=>prices[a]-prices[b]).map(i=>option('suit',i,wardrobes[g][i][0],e.body===i,suit(g,i),prices[i])).join('')+'</div>',
 ()=>slots.map((slot,j)=>'<h4>'+['Main','Second objet','Visage','Dos'][j]+'</h4><div class="cgrid things g'+g+'">'+items.map((name,i)=>Math.floor(i/4)===j?option('item',i,name,e[slot]===i,g===2?kitSprite(e.body,i):gear(i),thresholds[i]):'').join('')+'</div>').join(''),
 ()=>'<div class="cgrid">'+lists[g].map((n,i)=>option('loot',n,labels[n],e.prop===n,sprite('loot',n),gates[i])).join('')+'</div>'
 ]
 const scroll=$('.citems')?.scrollTop||0
 popup('Mon vestiaire','<div class="closet"><div class="cview">'+doll(chosen)+'<div><strong>'+names[chosen]+' · '+wardrobes[g][e.body][0]+'</strong><div>'+roles[limits.findLastIndex(x=>pts>=x)]+' · '+scoreText(pts)+' pts</div><small>'+(next?reward+' à '+next+' pts':'Collection complète')+'</small>'+btn('saveLook','Enregistrer '+names[chosen])+'</div></div><div class="cpick">'+tabs(['Avatars','Tenues','Accessoires','Trésors'],'section',section)+'<div class="citems">'+blocks[section]()+'</div></div></div>'+
 '<div class="cfoot">Les points débloquent les objets sans dépenser tes crédits. Seul le personnage affiché sera enregistré.<div>'+[['plain','Jouer sans avatar'],['off','Continuer sans jouer']].map(([m,t])=>btn('mode',t+(state.mode===m?' ✓':''),'light','data-mode="'+m+'"')).join(' ')+'</div></div>')
 $('.citems').scrollTop=scroll
}
function wear(b){
 const {kind,n}=b.dataset,i=Number(n),e=stuff(chosen)
 if(kind==='world')chosen=i*6
 if(kind==='character')chosen=i
 if(kind==='section'){section=i;$('.citems').scrollTop=0}
 if(kind==='suit')changeSuit(e,i)
 if(kind==='loot')e.prop=e.prop===i?-1:i
 if(kind==='item'){
  const slot=slots[Math.floor(i/4)]
  e[slot]=e[slot]===i?-1:i
 }
 closet()
 modal.querySelector('[data-kind="'+kind+'"][data-n="'+i+'"]')?.focus({preventScroll:true})
}
async function saveLook(b){
 const avatar=chosen,e=stuff(avatar)
 changeSuit(e,e.body)
 const outfits=suitPrices(group(avatar)).map((_,i)=>e.outfits[i]?slots.map(k=>e.outfits[i][k]):null)
 b.disabled=true
 try{
  await mutate('mode',{mode:'avatar',avatar,look:{body:e.body,prop:e.prop,outfits}})
  if(modal.contains(b))modal.close()
  bar()
  if(c)practice()
  else if(location.hash==='#boutique')shop()
  else if(location.hash!=='#etudiants')home()
  notify(names[avatar]+' · Équipement enregistré')
 }catch{
  b.disabled=false
  b.textContent='Réessayer la sauvegarde'
 }
}
