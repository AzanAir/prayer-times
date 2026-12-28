import {calculatePrayerEvents as calc} from '../dist/index.js'
import {readCalendar,minute} from '../research/moonsighting-calendar.mjs'
import {readFileSync as read} from 'node:fs'
const catalog=JSON.parse(read("../location-catalog/locations.json"))
const dir="test-data/private/swarm/moon30/"
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"]
import {runInNewContext} from "node:vm"
import {createHash} from "node:crypto"
import {writeFileSync} from "node:fs"
import assert from "node:assert/strict"
const source=read(dir+"before.js","utf8")
const sha=s=>createHash("sha256").update(s).digest("hex")
assert.equal(sha(source),"078e5f96a23dfaeb8cc5a143f4bf89f959aebb19fea8768fd69fd24483da4ef0")
const old=runInNewContext(source+"\nAzanAir").calculatePrayerEvents
const sky=JSON.parse(read(dir+"sky.json")),results=[]
const score=()=>keys.map(()=>[0,0,0,0])
for(const [id,file,year] of [["3FG7R","tonga",2027],["7VBM8","apia",2027],["NZ","waitangi",2026],["PHQ3M","wellington",2026]]){
const p=catalog.find(r=>r.id===id)??{latitude:-43.95,longitude:-176.566667,timezone:"Pacific/Chatham"}
const {days}=readCalendar(dir,p,year,2,dir+file+".html")
assert.equal(days.length,365)
const url=`https://www.moonsighting.com/praytable.php?year=${year}&tz=${p.timezone}&lat=${p.latitude}&lon=${p.longitude}&method=2&both=false&time=0`
const r={file,year,url,sha256:sha(read(dir+file+".html")),raw:score(),local:score(),before:score(),next:score(),physical:score(),oldPhysical:score(),gain:score(),loss:score()}
for(const {date,clocks} of days){
 const args={...p,date,method:"moonsighting",moonsightingProfile:"method-2"}
 const after=calc(args),before=old(args),next=calc({...args,date:new Date(Date.parse(date)+86400000).toISOString().slice(0,10)})
 const shift=date==="2026-04-04"?60:date==="2026-09-26"?-60:0
 keys.forEach((k,i)=>{
  const raw=clocks[i],local=raw+shift,a=minute(after[k].time),b=minute(before[k].time),physical=sky[id][date][i]
  assert.ok(Math.abs(a-local)<=4)
  for(let n=0;n<4;n++){
   for(const [name,v] of Object.entries({raw:a-raw,local:a-local,before:b-local,next:minute(next[k].time)-raw,physical:a-physical,oldPhysical:b-physical}))
    r[name][i][n]+=+(Math.abs(v)<=n)
   const change=+(Math.abs(a-local)<=n)- +(Math.abs(b-local)<=n)
   if(change)r[change>0?"gain":"loss"][i][n]++
  }
 })
}
results.push(r)
console.log(file,...["raw","local","before","next","physical","oldPhysical","gain","loss"].map(k=>k+" "+[0,1].map(n=>r[k].reduce((s,c)=>s+c[n],0)).join("/")))
}
writeFileSync("site/calendar/review/moonsighting-date-line.json",JSON.stringify(results,null,2)+"\n")
