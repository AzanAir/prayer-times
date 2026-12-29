// Fixed comparisons. Never infer a user's zone from a nearby coordinate.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc, calculateAmmanTimetableTrial, calculateJakimHistoricalZone} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=name=>readFileSync("test-data/private/"+name,"utf8");
const min=s=>Number(s.slice(0,2))*60+Number(s.slice(3,5));
const hash=s=>createHash("sha256").update(s).digest("hex");
const stats=()=>({days:0,before:[0,0,0,0],after:[0,0,0,0],gained:[0,0,0,0],lost:[0,0,0,0]});
function score(group,a,b,target){
 const x=Math.abs(a-target),y=Math.abs(b-target);
 assert.ok(Number.isInteger(x)&&Number.isInteger(y));
 group.days++;
 for(let i=0;i<4;i++){
  group.before[i]+=+(x<=i);
  group.after[i]+=+(y<=i);
  group.gained[i]+=+(x>i&&y<=i);
  group.lost[i]+=+(x<=i&&y>i);
 }
}
const data={baseline:{},zones:{},extensions:{},digests:{}};
for(const method of ["jordan","qatar","jakim"]){
 const dir="0.5.0/"+method+"/";
 const entries=JSON.parse(read(dir+"manifest.json")).entries;
 const events=method==="jordan"?["sunrise"]:method==="qatar"?["maghrib","isha"]:["isha"];
 for(const event of events)data.baseline[method+"."+event]=stats();
 for(const {point,file,days,sha256} of entries){
  const source=read(dir+file);
  assert.equal(hash(source),sha256);
  data.digests[file]=sha256;
  const rows=source.trim().split("\n").slice(1).map(l=>l.split(","));
  assert.equal(new Set(rows.map(r=>r[0])).size,days);
  assert.equal(rows.length,days);
  const seen=new Set();
  const test=(date,targets,bucket)=>{
   assert.ok(!seen.has(date));seen.add(date);
   const options={...point,date,method};
   const base=calc(options);
   const zone=point.id;
   const candidate=method==="jordan"?calculateAmmanTimetableTrial({date}):
     method==="qatar"?calc({...options,regionalProfile:"doha-evening"}):
     calculateJakimHistoricalZone({zone,date});
   if(method==="qatar"){
    for(const key of keys.slice(0,4))assert.equal(candidate[key].time,base[key].time);
    assert.equal(targets[5]-targets[4],90);
   }
   for(const event of events){
    const target=targets[keys.indexOf(event)],a=min(base[event].time),b=min(candidate[event].time);
    score(bucket[method+"."+event]??=stats(),a,b,target);
    if(method==="jakim"){
     const local=zone.startsWith("KTN")?min(calc({...options,jakimRegion:"kelantan"}).isha.time):a;
     const r=data.zones[zone]??={regional:stats(),historical:stats()};
     score(r.regional,a,local,target);
     score(r.historical,a,b,target);
     score(data.kelantanOnly??=stats(),a,local,target);
     score(data.kelantanZone??=stats(),a,zone.startsWith("KTN")?b:a,target);
    }
   }
  };
  for(const [date,...clocks] of rows){
   assert.equal(clocks.pop(),"0");
   test(date,clocks.map(min),data.baseline);
  }
  if(method==="qatar"){
   const raw=read("swarm/regions45/doha.json");
   data.digests.doha=hash(raw);
   for(const [date,values] of JSON.parse(raw))if(!seen.has(date))test(date,values,data.extensions);
  }
  if(method==="jordan"){
   const may=read("swarm/sources45/may.csv");
   data.digests.may=hash(may);
   for(const line of may.trim().split("\n")){
    const [date,...times]=line.split(",");
    test(date,times.map(min),data.extensions);
   }
   // The indexed ministry portal doesn't expose its selected city.
   const dec=read("swarm/east46/dec.json");
   data.digests.dec=hash(dec);
   data.unknownCity={};
   JSON.parse(dec).forEach((value,i)=>test("2026-12-"+String(9+i).padStart(2,"0"),[null,value],data.unknownCity));
  }
 }
}
// Separate controls for the same two zones, excluding 2026 already scored above.
const replay=JSON.parse(readFileSync("site/calendar/review/jakim-region-replay.json","utf8"));
data.transfer=stats();
for(const row of replay.filter(r=>r.zone.startsWith("KTN"))){
 const event=keys.indexOf("isha");
 if(row.year===2026){
  const original=data.zones[row.zone].historical;
  assert.deepEqual(original.before,row.city[event]);
  assert.deepEqual(original.after,row.area[event]);
  assert.deepEqual(original.lost,row.areaLoss[event]);
  continue;
 }
 data.transfer.days+=row.days;
 for(let i=0;i<4;i++){
  data.transfer.before[i]+=row.city[event][i];
  data.transfer.after[i]+=row.area[event][i];
  data.transfer.lost[i]+=row.areaLoss[event][i];
  data.transfer.gained[i]+=row.area[event][i]-row.city[event][i]+row.areaLoss[event][i];
 }
}
writeFileSync("site/calendar/review/east46.json",JSON.stringify(data,null,2)+"\n");
