export function dress(s,d,assert){
 const g=Math.floor(d.avatar/6), prices=g===2?[0,50,150,300,600,1000,800]:[0,50,150,300,600,1000]
 const allowed=(i,a)=>Number.isInteger(i)&&i>=0&&a[i]<=s.points
 const {body,prop,outfits}=d.look
 assert(allowed(body,prices)&&Array.isArray(outfits)&&outfits.length===prices.length)
 const treasures=[[0,1,2,3],[4,5,6,7],[8,1,2,11]][g]
 assert(prop===-1||allowed(treasures.indexOf(prop),[20,100,250,500]))
 const thresholds=[50,250,500,900,100,300,600,1000,150,350,700,1100,200,400,800,1200]
 const saved={}
 outfits.forEach((items,n)=>{
  if(items===null)return
  assert(allowed(n,prices)&&Array.isArray(items)&&items.length===4)
  saved[n]=Object.fromEntries(['staff','shield','mask','cape'].map((key,j)=>{
   const i=items[j]
   assert(i===-1||Math.floor(i/4)===j&&allowed(i,thresholds))
   return [key,i]
  }))
 })
 ;(s.equipment??={})[d.avatar]={body,prop,outfits:saved,...saved[body]}
}
