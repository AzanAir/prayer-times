import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc} from "../dist/index.js";
import data from "../site/calendar/review/iran94.json" with {type:"json"};
const points={"2MY67":[35.69439,51.42151],"9TEVV":[36.29807,59.60567],"J63MY":[32.6538966,51.6659656]};
test("Iranian annual panels cover four events without scoring sunset or midnight as prayers",()=>{
 assert.equal(new Set(data.map(r=>r.id+r.year)).size,6);
 assert.equal(data.reduce((n,r)=>n+r.overlap,0),90);
 const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
 for(const r of data){
  assert.ok(r.source.startsWith("https://calendar.ut.ac.ir/documents/")&&r.source.includes(r.city+r.year+".pdf/"));
  assert.deepEqual(r.scores.map(s=>s.key),keys);
  assert.deepEqual(r.outliers,[]);
  for(const [j,s] of r.scores.entries()){
   assert.equal(s.solar[1],365);
   if([3,5].includes(j)){
    assert.equal(s.official,null);assert.equal(r.relay[j],null);continue;
   }
   assert.equal(r.relay[j][1],r.overlap);
   for(const p of ["station","catalog"])assert.deepEqual(s.official[p].slice(1),[365,365,365]);
  }
  const predictions=Array.from({length:365},(_,i)=>{
   const ms=Date.UTC(r.year===1404?2025:2026,2,21+i),date=new Date(ms).toISOString().slice(0,10);
   return [date,...[[r.latitude,r.longitude],points[r.id]].map(([latitude,longitude])=>{
    const e=calc({method:"tehran",date,latitude,longitude,timezone:"Asia/Tehran"});
    return keys.map(k=>e[k].utcMinute-ms/60000+210);
   })];
  });
  assert.equal(createHash("sha256").update(JSON.stringify(predictions)).digest("hex"),r.forecast);
 }
 const sum=fn=>data.flatMap(r=>r.scores).filter(s=>s.official).reduce((n,s)=>n+fn(s.official),0);
 assert.equal(sum(s=>s.station[0]),8653);
 assert.equal(sum(s=>s.catalog[0]),8456);
 assert.equal(sum(s=>s.worse),22);
 assert.equal(sum(s=>s.station[0]-s.catalog[0]+s.worse),219);
 assert.equal(data.flatMap(r=>r.relay).reduce((n,s)=>n+(s?s[1]-s[0]:0),0),24);
});
