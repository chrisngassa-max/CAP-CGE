import assert from 'node:assert/strict'
import {paris,monday,distinct,snapshot,leaderboard} from './palmares.mjs'
for(const [utc,day] of [['2026-12-27T22:59:59Z','2026-12-27'],['2026-12-27T23:00:00Z','2026-12-28'],['2026-07-12T21:59:59Z','2026-07-12'],['2026-07-12T22:00:00Z','2026-07-13']])assert.equal(paris(Date.parse(utc)),day)
assert.equal(monday('2027-01-01'),'2026-12-28')
assert.deepEqual([0,99.5,100,200,300,500,700,1400].map(distinct),[0,0,1,1,2,3,4,4])
const record=snapshot({alias:'A',points:42.5,answers:{'V15-P01-01':{earned:20},'V15-P01-02':{earned:10,day:'2026-12-27'},'V36-P01-01':{earned:2.5,day:'2026-12-28'},'V36-P01-02':{earned:10,day:'2026-12-29'}}})
const list=[{active:true,id:'A'},{active:true,id:'B'},{active:true,id:'C'}]
const board=(period,now='2026-12-29T10:00:00Z')=>leaderboard(list,'A',id=>({...record,alias:id,total:id==='C'?10:record.total}),period,15,Date.parse(now)).rows
assert.equal(board('jour')[0].value,10)
assert.equal(board('semaine')[0].value,12.5)
assert.equal(board('video')[0].value,30)
assert.equal(board('general')[0].value,42.5)
assert.deepEqual(board('general').map(x=>x.rank),[1,1,3])
assert.deepEqual(board('jour','2026-12-29T23:00:00Z'),[])
assert.deepEqual(board('semaine','2027-01-03T23:00:00Z'),[])
console.log('OK minuit été/hiver, lundi, année, égalités, demi-points, anciens gains et collection')
