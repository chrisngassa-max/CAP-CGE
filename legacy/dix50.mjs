import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {grille50,options50} from './grille50.mjs'
const url='http://127.0.0.1:18992'
const chapters=JSON.parse(readFileSync('assets/private/catalog.json'))
async function session(token,account){
 let cookie=''
 const send=async(path,obj,expected=200)=>{
 const r=await fetch(url+'/'+path,{method:obj?'POST':'GET',headers:{Origin:url,Cookie:cookie,'Content-Type':'application/json','X-Cap-Account':account},body:obj?JSON.stringify(obj):undefined})
 if(path==='join')cookie=r.headers.get('set-cookie')?.split(';')[0]
 assert.equal(r.status,expected,account.slice(0,5)+' '+path+' '+(obj?.action||'')+' '+(obj?.n||'')+' status '+r.status)
 return await r.json().catch(()=>({}))
 }
 await send('join',{token});assert.equal((await send('state')).account,account)
 return send
}
const owner=await session('z'.repeat(43),'owner'),admin=(action,args={})=>owner('students',{action,...args})
await owner('beta',{action:'toggle',open:true})
const profiles=[]
const names=['Révision guidée','Budget serré','Thème 2027','Besoin de méthode','Préférence pour le gratuit','Révision mobile','Paiement familial','Retour après une pause','Préparation intensive','Essai écourté']
const choice={3:[0,1,2,0,1,0,0,0,0,1],11:[0,0,1,2,1,0,2,3,0,0],26:[0,1,2,3,4,0,0,0,0,0],27:[0,3,1,0,5,3,6,2,1,0],28:[0,2,1,1,3,4,4,1,0,3],29:[0,2,1,0,7,4,3,2,0,7],30:[4,0,3,2,1,5,6,3,4,1],32:[[0,1,3],[6,4],[0,2],[0,1],[8],[5,4],[2,6],[3,4],[0,1,2],[8]],33:[1,0,1,0,2,0,3,1,1,2],35:[1,3,1,0,3,2,4,2,1,3],36:[2,0,2,1,5,0,7,4,2,5],37:[0,3,1,2,3,1,5,3,0,3]}
const free=[3900,0,3500,2900,null,2000,null,3000,4500,null]
const comments=['Je voudrais une copie annotée.','Un petit budget pour les révisions.','Des exemples sur le thème.','Une méthode pas à pas.','','Télécharger une fiche pour le train.','Une aide après le corrigé.','Un planning de révision.','Un exemple complet de réponse.','']
const labels=['Pauses trop courtes','Fin de mot peu audible','Transition utile','Exemple concret','Son irrégulier','Débit trop rapide','Retour à la règle utile','Parenthèse un peu longue','Intonation utile','Explication à revoir']
const extra=[[1,4,7,11,38,25],[2,3,9,10,39,26],[5,6,8,12,40,13],[14,15,16,17,41,7],[18,19,20,21,42,11],[22,23,24,7,43,38],[1,8,9,11,44,39],[3,4,6,13,45,46],[7,10,11,47,48,49],[1,16,30,50]]
for(let i=0;i<10;i++){
 const name='Démo CGE '+String(i+1).padStart(2,'0')
 let row=(await admin('list')).find(r=>r.name===name)
 if(!row)row=await admin('create',{name})
 const send=await session((await admin('issue',{id:row.id})).token,row.id)
 let time=0
 const call=(action,args={},status=200)=>send('beta',{action,...(action.endsWith("50")?{wave:1}:{}),testMinutes:time,...args},status)
 await call('erase');await call('consent',{yes:true})
 const ctx=k=>{
  const v=i===6?15:[15,36,1,15,36,15,15,1,36,1][i],p=k%6+1
  const part=chapters[v-1].chapters[p-1]
  return {v,p,t:Math.floor(part.start+Math.min(25,(part.end-part.start)/2)),rate:100,q:'',term:''}
 }
 const ask=(event,ready,pool,c)=>call('ask50',{event,ready,pool,ctx:c})
 let answered=0
 async function reply(n,c){
  const k=choice[n]?.[i]??(n===34||n===31?0:n===38&&i===0?2:n===39?3:n===40?1:n===7&&i===5?2:n===7&&i===8?3:n===50?6:0)
  const pass=n===1&&i===6,na=n===3&&i===7
  if([15,17,18,19,20,21,22,25,26,30].includes(n))c={v:0,p:0,t:0,rate:0,term:'',q:''}
  if(n===44)c={v:15,p:4,t:1311,q:'',rate:100,term:'interprétation'}
  const data={n,ctx:c,note:n===31?comments[i]:n===7&&i===5?'Il manque le passage de la règle à la phrase.':'',picks:pass||na?[]:[k].flat(),kind:pass?'pass':na?'na':'ok',amount:n===34?free[i]:null}
  if(n===31&&!data.note)data.picks=[1]
  if(n===32)await call('answer50',{...data,picks:[0,1,2,3]},400)
  await call('answer50',data)
  if(!pass&&!na)answered++
 }
 await ask('course',false,[],ctx(0))
 if(i<9)await ask('review',false,[],{...ctx(0),q:'V15-P01-01'})
 if(i===0)await call('answer50',{n:35,ctx:ctx(0),picks:[0],note:'',kind:'ok'},409)
 for(const [j,n] of extra[i].entries()){
  if(j<4&&i!==9&&!(n>=38&&j>0&&extra[i].slice(0,j).some(v=>v>=38))){
   const r=await ask('pause',true,[n],ctx(j));assert.equal(r.prompt,n)
   assert.equal((await ask('pause',true,[8],ctx(j+1))).prompt,null)
  }
  await reply(n,ctx(j));time+=4
 }
 if(i!==9)assert.equal((await ask('pause',true,[50],ctx(5))).prompt,null)
 await call('moment50',{ctx:ctx(1),reason:[3,1,5,7,0,2,8,6,4,8][i],effect:[1,1,0,0,1,1,0,1,0,2][i],note:labels[i]})
 let visits=1
 if(i!==9){
  for(let turn=0;turn<3;turn++){
   visits++;time=1440*(turn+1);await ask('active',false,[],ctx(0))
   for(let j=0;j<4;j++){
    const info=await call('info')
    if(!info.study.next)break
    const c={v:0,p:0,t:0,rate:0,q:'',term:''}
    const r=await ask('home',true,[],c)
    assert.equal(r.prompt,info.study.next)
    await reply(r.prompt,c);time+=4
   }
  }
  assert.equal((await call('info')).study.next,0)
 }
 const prof={name,path:names[i],visits,answers:answered,decision:i===9?'Sortie avant les prix':options50(35)[choice[35][i]]}
 profiles.push(prof);console.log(name,answered)
 await send('logout',{})
}
const r=(await owner('beta',{action:'dashboard'})).reports[0]
assert.equal(r.count,10);assert.equal(r.marks.length,10)
assert.equal(r.forms.filter(x=>x.kind==='ok').length,profiles.reduce((sum,p)=>sum+p.answers,0))
assert.equal(new Set(r.forms.map(x=>x.n)).size,50)
assert(!r.forms.some(x=>x.n===34&&x.offer>1))
assert(r.forms.some(x=>x.amount===0))
const data={...r,profiles}
writeFileSync('simulation50.mjs','export default '+JSON.stringify(data)+'\n')
console.log('10 profils',r.forms.length,'choix, dont',r.forms.filter(x=>x.kind==='ok').length,'avis',r.marks.length,'repères')
await owner('logout',{})
