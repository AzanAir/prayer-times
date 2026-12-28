import {readFileSync as read, writeFileSync} from "node:fs"
import {createHash} from "node:crypto"
import {strict as assert} from "node:assert"
import SolarTime from "../dist/vendor/adhan/SolarTime.js"
import {calculateJakimZoneEvents,calculateJakimHistoricalZone} from "../dist/index.js"
const zones=JSON.parse(read("site/calendar/review/zones.json"))
const results=[]
const source=process.argv[2]+"/jakim27/"
const verified=JSON.parse(read(source+"verified.json"))
const expected={WLY01:"da8e0564a4b2cb2b32375b4ca655c6ae23863c219270c67e3c7c399b1abc10da",SGR01:"3150a8ff61f0ad6ba2f9f9a9a1e61c931979952e856837653bc1876f02b6d86a"}
const keys=['fajr','sunrise','dhuhr','asr','maghrib','isha']
const n=s=>parseInt(s)*60+Number(s.slice(3,5))
const counts=()=>keys.map(()=>[0,0,0,0])
for(const zone of ["WLY01","SGR01"]){
 const raw=read(source+zone+"-2018.json")
 const sha=createHash("sha256").update(raw).digest("hex")
 assert.equal(sha,expected[zone])
 const ref=JSON.parse(raw)
 assert.equal(ref.zone,zone)
 assert.equal(ref.prayerTime.length,365)
 for(const count of [2,3]){
 const selected=(zone==="WLY01"?2:3)===count
 const points=[...zones[zone].points,[2+38/60+5.1/3600,101+37/60+35.6/3600]].slice(0,count).map(([latitude,longitude])=>({latitude,longitude}))
 const out={zone,sha,count,selected,base:counts(),trial:counts(),lost:0,exactLost:0,misses:[]}
 const hash=createHash('sha256')
 for(const [i,row] of ref.prayerTime.entries()){
  const day=new Date(Date.UTC(2018,0,i+1)),date=day.toISOString().slice(0,10)
  assert.equal(row.date,date.slice(-2)+"-"+'Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis'.split(" ")[day.getUTCMonth()]+"-2018")
  const baseline=calculateJakimZoneEvents({date,points})
  const twenty=Math.max(...points.map(p=>Math.ceil(Math.floor(new SolarTime(day,p).hourAngle(-20,false)*3600)/60)+480))
  const values=[]
  for(const [j,key] of keys.entries()){
   const clock=row[key==='sunrise'?'syuruk':key]
   assert.match(clock,/^[0-2]\d:[0-5]\d:00$/)
   const v=n(clock),a=n(baseline[key].time),b=j===0?twenty:a
   const x=Math.abs(a-v),y=Math.abs(b-v)
   values.push(String(Math.floor(b/60)).padStart(2,'0')+':'+String(b%60).padStart(2,'0'))
   if(y>1)out.misses.push([date,key,b-v])
   out.lost+=+(x<=1&&y>1);out.exactLost+=+(x===0&&y!==0)
   for(let m=0;m<4;m++){out.base[j][m]+=+(x<=m);out.trial[j][m]+=+(y<=m)}
  }
  if(selected){
   const events=calculateJakimHistoricalZone({zone,date})
   assert.deepEqual(keys.map(k=>events[k].time),values)
  }
  hash.update([date,...values].join(',')+'\n')
 }
 out.digest=hash.digest('hex')
 if(selected){
  out.independent=verified[zone]
  assert.equal(out.independent.JPL[1],365)
  assert.deepEqual(out.independent.ephem[1],keys.map(()=>365))
 }
 results.push(out)
 }
}
writeFileSync("site/calendar/review/malaysia-2018.json",JSON.stringify(results,null,2)+"\n")
