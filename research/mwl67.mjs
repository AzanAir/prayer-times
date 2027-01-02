// Indexed Al-Farooq Atlanta Ramadan timetables. Preserve private source extracts.
// Each row has an ISO date followed by the eight original clock fields in printed order.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const hash=s=>createHash("sha256").update(s).digest("hex");
const raw=readFileSync("test-data/private/swarm/mwl67/rows.json","utf8");
assert.equal(hash(raw),"75c8fecb096b89654571763bde1024c3b43855ea2d6ebd92561f5a6cd84e6a2c");
const source=JSON.parse(raw);
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json")).find(r=>r.id==="JXUGZ");
assert.deepEqual([catalog.latitude,catalog.longitude,catalog.countryCode,catalog.timezone],[33.769805,-84.414581,"US","America/New_York"]);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0,0]);
const make=()=>({days:0,base:empty(),plusFive:empty(),loss:empty(),hanafi:[0,0,0,0],min:keys.map(()=>Infinity),max:keys.map(()=>-Infinity)});
const report={keys,points:{mosque:{latitude:33.786122,longitude:-84.401842,timezone:"America/New_York"},catalog},
 declared:{mosque:make(),catalog:make()},other:{mosque:make(),catalog:make()},years:[]};
const minute=e=>parseInt(e.time)*60+Number(e.time.slice(3))+1440*e.dayOffset;
const seen=new Set();
for(const {year,rows,url} of source){
 const declared=year!==2026;
 const r={year,url,declared,start:rows[0][0],end:rows.at(-1)[0],digest:hash(JSON.stringify(rows)),mosque:make(),catalog:make(),misses:[]};
 const predictions=[];
 assert.equal(rows.length,30);
 for(const [i,[date,...clocks]] of rows.entries()){
  assert.equal(date,new Date(Date.parse(r.start)+86400000*i).toISOString().slice(0,10));
  assert.ok(!seen.has(date));seen.add(date);
  assert.equal(clocks.length,8);
  const target=[0,1,2,4,6,7].map((j,k)=>{
   const clock=clocks[j];
   assert.match(clock,/^(?:0?[1-9]|1[0-2]):[0-5]\d$/);
   const hours=parseInt(clock);
   return (hours%12+(k>=2?12:0))*60+Number(clock.slice(-2));
  });
  assert.ok(target.every((t,k)=>!k||t>target[k-1]),date);
  for(const [id,p] of Object.entries(report.points)){
   const options={...p,date,method:"mwl"};
   const base=calc(options),hanafi=calc({...options,madhab:"hanafi"});
   assert.deepEqual(base,calc({...options,madhab:"standard"}));
   const values=keys.map(k=>minute(base[k]));
   predictions.push([date,id,...values,minute(hanafi.asr)]);
   const diffs=values.map((v,k)=>v-target[k]);
   if(id==="mosque")for(const [i,delta] of diffs.entries()){
    if(Math.abs(delta+(i===4?5:0))>3)r.misses.push({date,key:keys[i],delta});
   }
   for(const g of [r[id],(declared?report.declared:report.other)[id]]){
    g.days++;
    for(const [i,d] of diffs.entries()){
     g.min[i]=Math.min(g.min[i],d);g.max[i]=Math.max(g.max[i],d);
     for(let j=0;j<=3;j++){
      const before=Math.abs(d)<=j,after=Math.abs(d+(i===4?5:0))<=j;
      g.base[i][j]+=+before;g.plusFive[i][j]+=+after;g.loss[i][j]+=+(before&&!after);
      if(i===3)g.hanafi[j]+=+(Math.abs(minute(hanafi.asr)-target[i])<=j);
     }
    }
   }
  }
 }
 r.engine=hash(JSON.stringify(predictions));
 report.years.push(r);
}
writeFileSync("site/calendar/review/mwl67.json",JSON.stringify(report,null,2)+"\n");
