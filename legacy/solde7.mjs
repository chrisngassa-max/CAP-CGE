import assert from 'node:assert/strict'
import {wallet,purchase} from './boutique.mjs'
const s={points:9.5,mode:'avatar',equipment:{2:{body:0}},demo:['3']}
wallet(s)
assert.equal(s.balance,0)
s.points+=.5
assert.equal(wallet(s).balance,1)
assert.ok(purchase(s,'1',2,2,1))
assert.ok(purchase(s,'1',1,null,1))
assert.ok(purchase(s,'1',1,2,1))
assert.equal(s.spent,0)
s.points=79.5
for(const [id,price] of [['1',2],['2',2],['3',3]]){
 for(let attempt=0;attempt<2;attempt++)assert.equal(purchase(s,id,price,price,1),undefined)
}
assert.equal(s.balance,0)
assert.equal(s.purchases.length,3)
assert.equal(s.spent,7)
assert.equal(s.points,79.5)
assert.equal(s.equipment[2].body,0)
s.points+=.5
assert.equal(wallet(s).balance,1)
console.log('OK simulation locale, reports, 3 achats, doublons, refus et gains ultérieurs')
