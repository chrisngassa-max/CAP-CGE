import assert from 'node:assert/strict'
import {progressive} from './progressif.mjs'
let now=Date.parse('2026-12-28T09:00:00Z')
const options={limit:4}
function session(){
 const record={answers:{}}
 return (event,minutes=0,ready=true)=>{
  now+=minutes*60000
  return progressive(record,{event,ready},now,0,options)?.prompt
 }
}
let call=session()
assert.equal(call('accueil'),null)
assert.equal(call('cours',0,false),null)
assert.equal(call('pause'),'cours')
assert.equal(call('pause'),null)
assert.equal(call('indice',0,false),null)
assert.equal(call('corrige',0,false),null)
assert.equal(call('bilan',2),null)
assert.equal(call('bilan',1),'indice')
assert.equal(call('bilan',3),'corrige')
assert.equal(call('avatar',3),'avatar')
assert.equal(call('boutique',4),null)
assert.equal(call('accueil',29),null)
assert.equal(call('accueil',30),'boutique')
assert.equal(call('boutique',5),null)
assert.equal(call('accueil',24*60),null)
assert.equal(call('pause'),'reprise')
assert.equal(call('accueil',24*60*6),'satisfaction')
assert.equal(call('accueil',3),'retour')
assert.equal(call('accueil',3),null)
call=session()
assert.equal(call('mute'),null)
assert.equal(call('cours'),null)
assert.equal(call('resume'),null)
assert.equal(call('cours'),'cours')
assert.equal(call('accueil',24*60),null)
now=Date.parse('2026-03-28T22:52:00Z')
call=session()
assert.equal(call('cours'),'cours')
assert.equal(call('pause',9),'reprise')
call=session()
for(const event of ['lecon','exemple','clarte','examen']){
 assert.equal(call(event,3,false),null)
 assert.equal(call('pause'),event)
}
console.log('OK première visite, deux navigateurs sur un même état, intervalle, plafond, 30 min, J+1, J+7, Paris et désactivation')
