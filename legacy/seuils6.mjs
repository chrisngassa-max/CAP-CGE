import {dress} from './collection.mjs'
import assert from 'node:assert/strict'
let n=0
for(let avatar=0;avatar<18;avatar++){
 const group=Math.floor(avatar/6)
 const prices=[0,50,150,300,600,1000,...(group===2?[800]:[])]
 for(const [body,min] of prices.entries()){
  const verify=(threshold,item=-1,prop=-1)=>{
   const outfits=prices.map(()=>null)
   outfits[body]=[-1,-1,-1,-1]
   if(item>=0)outfits[body][Math.floor(item/4)]=item
   const d={avatar,look:{body,prop,outfits}}
   const points=Math.max(min,threshold),s={points,credits:12}
   dress(s,d,assert)
   assert.equal(s.equipment[avatar].body,body)
   assert.equal(s.equipment[avatar].prop,prop)
   assert.equal(s.credits,12)
   if(points)assert.throws(()=>dress({points:points-.5},d,assert))
   n++
  }
  verify(0)
  ;[50,250,500,900,100,300,600,1000,150,350,700,1100,200,400,800,1200].forEach((v,i)=>verify(v,i))
  ;[20,100,250,500].forEach((v,i)=>verify(v,-1,[[0,1,2,3],[4,5,6,7],[8,1,2,11]][group][i]))
 }
}
console.log(n,'combinaisons OK')
