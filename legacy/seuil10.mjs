import {beta,purge} from './beta.mjs'
import assert from 'node:assert/strict'
const rows=Array.from({length:6},(_,i)=>({id:String(i),name:i===5?'Pilote A':'Anonyme '+i}))
const kv=new Map([['roster',rows]])
kv.put=kv.set
const now=Date.now(),ttl=30*86400000
const call=(index,action,data={})=>beta(kv,rows[index],index===-1,{action,...data},now,(value,status=200)=>({value,status}),(status=400)=>({status}))
const dash=()=>call(-1,'dashboard').value.groups
const vote={topic:'corrige',choice:0,wave:1}
assert.equal(call(0,'survey',vote).status,409)
assert.equal(call(-1,'toggle',{open:true}).status,200)
assert.equal(call(0,'survey',vote).status,409)
assert.equal(call(0,'consent',{yes:false}).status,200)
assert.equal(call(0,'survey',vote).status,409)
for(let i=0;i<5;i++){
 assert.equal(call(i,'consent',{yes:true}).status,200)
 assert.equal(call(i,'survey',vote).status,200)
 assert.equal(call(i,'survey',vote).status,200)
 assert.equal(call(i,'survey',{...vote,choice:1}).status,409)
 assert.equal(dash()[0].results.corrige[0],i+1)
}
assert.deepEqual(dash()[0].results.corrige,[5,0,0,0])
assert.equal(call(5,'survey',{...vote,wave:0}).status,200)
assert.equal(dash()[1].count,1)
assert.equal(dash()[0].count,5)
call(2,'erase')
assert.equal(dash()[0].results.corrige[0],4)
call(1,'consent',{yes:false});assert.equal(dash()[0].results.corrige[0],3)
const issue={nonce:crypto.randomUUID(),context:'V15-P01-01',category:'lecture',impact:'gene'}
for(let i=0;i<2;i++)assert.equal(call(0,'issue',issue).status,200)
assert.equal(dash()[0].issues.length,1)
assert.equal(call(0,'issue',{...issue,extra:'x'}).status,400)
assert.equal(purge(kv,now+ttl-1),now+ttl)
assert.equal(purge(kv,now+ttl),null)
assert.equal(dash()[0].count,0)
assert.equal(dash()[0].issues.length,0)
console.log('OK accord, refus, premier avis, doublons, retrait, fermeture, suppression à 30 jours et séparation')
