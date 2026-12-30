const formatter=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'})
export const paris=ms=>formatter.format(ms)
export function monday(day){
 const d=new Date(day+'T00:00:00Z')
 d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7)
 return d.toISOString().slice(0,10)
}
// Même ordre des exemplaires que Figurines-CGE/communaute.mjs, sans échanges.
export const distinct=points=>Math.min(4,Math.ceil(Math.floor(points/100)/2))
export function snapshot(s){
 const videos={},days={}
 for(const [id,a] of Object.entries(s.answers)){
  if(!(a.earned>0))continue
  const n=Number(id.slice(1,3))
  videos[n]=(videos[n]||0)+a.earned
  if(a.day)days[a.day]=(days[a.day]||0)+a.earned
 }
 return {alias:s.alias,total:s.points,videos,days}
}
export function leaderboard(list,me,read,period,n,now){
 const today=paris(now),start=monday(today),rows=[]
 for(const r of list){
  if(!r.active)continue
  const entry=read(r.id)
  if(!entry)continue
  const {alias,total,videos,days}=entry
  const value=period==='jour'?days[today]||0:
   period==='semaine'?Object.entries(days).reduce((sum,[day,pts])=>day>=start&&day<=today?sum+pts:sum,0):
   period==='video'?videos[n]||0:period==='collection'?distinct(total):total
  if(value>0)rows.push({alias,value,mine:r.id===me})
 }
 rows.sort((a,b)=>b.value-a.value||a.alias.localeCompare(b.alias))
 rows.forEach((r,i)=>r.rank=i&&rows[i-1].value===r.value?rows[i-1].rank:i+1)
 return {today,start,rows}
}
