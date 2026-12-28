import {readFileSync as read,writeFileSync as save} from "node:fs"
import {calculateDiyanetEstimate as calc} from '../dist/index.js'
import {solar} from '../research/summer-trial.mjs'
import assert from "node:assert/strict"
const root=process.argv[2]+'/'
const sites=JSON.parse(read('../location-catalog/locations.json'))
const rows=JSON.parse(read(root+'de421.json'))
const keys=['fajr','sunrise','dhuhr','asr','maghrib','isha']
const results=keys.map(()=>({n:0,exact:[0,0],within:[0,0],loss:0}))
for(const [id,years] of Object.entries(rows)){
 const p=sites.find(p=>p.id===id)
 for(const year of Object.values(years))for(const [date,z,sky] of year.rows){
  const day=Date.parse(date)/86400000
  const anchor=day-Math.floor((Math.round(720-4*p.longitude)+z[2])/1440)
  const before=solar(anchor,p.latitude,p.longitude,17).times
  const events=calc({...p,date,diyanetProfile:'world',polar:'seasonal'})
  for(const [i,k] of keys.entries()){
   const t=day*1440+Math.round(sky[i])
   const gaps=[anchor*1440+Math.round(before[i]),events[k].utcMinute].map(x=>Math.abs(x-t))
   const r=results[i]
   r.n++
   for(const j of [0,1]){
    r.exact[j]+=+(gaps[j]===0)
    r.within[j]+=+(gaps[j]<=1)
   }
   r.loss+=+(gaps[0]<=1&&gaps[1]>1)
  }
 }
}
assert.ok(results.every(r=>r.n===6577))
const py=JSON.parse(read("site/calendar/review/date-line.json")).physical
for(const [i,r] of results.entries()){
 assert.deepEqual(r.within,[py[i].before[1],py[i].after[1]])
 assert.equal(r.loss,0)
}
const differences=JSON.parse(read(root+"differences.json"))
for(const d of Object.values(differences))assert.ok(Math.max(...d.maxSeconds)<1)
save("site/calendar/review/date-line-sky.json",JSON.stringify({keys,results,differences},null,2)+"\n")
