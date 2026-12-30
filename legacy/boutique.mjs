// Aucun tarif publié. Activer chaque offre après validation du prix et du média.
export const prices={'1':null,'2':null,'3':null}
export const filmKey=id=>'cap-cge-bts-0'+id+'.mp4'
export function wallet(s){
 s.purchases??=[]
 s.credits=Math.floor(s.points/10)
 s.spent=s.purchases.reduce((sum,p)=>sum+p.price,0)
 s.balance=s.credits-s.spent
 return s
}
export function purchase(s,item,quote,price,at){
 wallet(s)
 if(s.purchases.some(p=>p.item===item))return
 if(!Number.isSafeInteger(price)||price<=0||quote!==price)return 'Cette offre a changé. Actualise la boutique.'
 if(s.balance<price)return 'Solde insuffisant. Aucun crédit débité.'
 s.purchases.push({item,price,at})
 wallet(s)
}
