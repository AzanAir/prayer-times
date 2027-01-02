import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {catalog,keys,minute,inputs,rows,makkah} from "./gulf-calendars.mjs";
import {calculatePrayerEvents,createCatalogCalculator} from "../dist/index.js";
import prior from "../site/calendar/review/gulf48.json" with {type:"json"};
assert.deepEqual(inputs,prior.inputs);
const calc=createCatalogCalculator(catalog);
const east={latitude:26.27117697,longitude:50.67353633};
const west={latitude:26.2332,longitude:50.4541};
const ramadan=makkah.rows.filter(r=>r.month===9).map(r=>r.date);
assert.equal(ramadan.length,29);
assert.ok(ramadan.every((date,i)=>Date.parse(date)===Date.UTC(2027,1,8+i)));
const compared=[];
for(const [id,variants] of [
 ["WBTPP",["gulf","split-gulf","angles","split-angles"]],
 ["BEZZB",["gulf","kuwait"]],["QLB6B",["gulf","dubai"]],
 ["9TBAN",["gulf","umm-al-qura","ramadan"]],["NPZJS",["gulf","qatar","doha-id"]]
]){
 const point=catalog.find(p=>p.id===id);
 const days=rows.get(id);
 for(const variant of variants){
  const counts=keys.map(()=>[0,0,0,0]),range=keys.map(()=>[1440,-1440]);
  const digest=createHash("sha256");
  for(const [date,clocks] of [...days].sort()){
   const method=variant.endsWith("angles")?"karachi":variant==="split-gulf"?"gulf":variant==="ramadan"?"umm-al-qura":variant==="doha-id"?"qatar":variant;
   const o={date,method,ramadanNight:variant==="ramadan"&&ramadan.includes(date),madhab:"standard"};
   const split=variant.startsWith("split-");
   const am=split?calculatePrayerEvents({...o,...east,timezone:point.timezone}):calc(id,o);
   const pm=split?calculatePrayerEvents({...o,...west,timezone:point.timezone}):calc(id,{...o,catalogProfile:variant==="doha-id"?"local":"standard"});
   for(const [j,key] of keys.entries()){
    const event=(j<2?am:pm)[key];
    assert.equal(event.dayOffset,0);
    digest.update(event.utcMinute+"\n");
    const delta=minute(event.time)-clocks[j];
    range[j]=[Math.min(delta,range[j][0]),Math.max(delta,range[j][1])];
    for(let i=0;i<4;i++)counts[j][i]+=+(Math.abs(delta)<=i);
   }
  }
  const row={id,variant,days:days.size,counts,range,digest:digest.digest("hex")};
  if(variant==="gulf"){
   const previous=prior.sites.find(r=>r.id===id);
   assert.deepEqual(counts,previous.counts);
   assert.equal(row.digest,previous.digest);
  }
  compared.push(row);
  console.log(id,variant,counts.map(c=>c[1]+"/"+c[3]).join(" "),range[0]);
 }
}
const root="test-data/private/swarm/gulf100/";
const digest=f=>createHash("sha256").update(readFileSync(root+f)).digest("hex");
const pdf=digest("waq7.pdf");
assert.equal(pdf,"7dbfd53b78a6bc7df9ba4d28271143cb7baab61d9613023afc0e7027c1147ca6");
const primary=readFileSync(root+"first.txt","utf8").trim().split(/\r?\n/).map((l,i)=>[
 new Date(Date.UTC(1990,i<31?0:6,i%31+1)).toISOString().slice(0,10),
 ...l.split(" ").map(t=>Math.floor(+t/100)*60+(+t%100))]);
assert.equal(primary.length,62);
assert.deepEqual(primary,readFileSync(root+"second.csv","utf8").trim().split(/\r?\n/).map(l=>{
 const [date,...clocks]=l.split(",");
 return [date,...clocks.map(minute)];
}));
const manama={latitude:26.24,longitude:50.58,timezone:"Asia/Bahrain"};
const history=[];
for(const month of ["1990-01","1990-07"])for(const method of ["gulf","egypt"]){
 const counts=keys.map(()=>[0,0,0,0]),gaps=[],errors=[];
 const forecast=createHash("sha256");
 for(const [date,...clocks] of primary.filter(([date])=>date.startsWith(month))){
  assert.equal(clocks.length,6);
  assert.ok(clocks.every((v,i)=>!i||v>clocks[i-1]));
  gaps.push(clocks[5]-clocks[4]);
  const e=calculatePrayerEvents({...manama,method,date});
  keys.forEach((k,i)=>{
   assert.equal(e[k].dayOffset,0);
   forecast.update(e[k].utcMinute+"\n");
   const diff=minute(e[k].time)-clocks[i];
   if(i===5)errors.push(diff);
   for(let j=0;j<=3;j++)counts[i][j]+=+(Math.abs(diff)<=j);
  });
 }
 assert.equal(gaps.length,31);
 history.push({method,month,counts,gap:[Math.min(...gaps),Math.max(...gaps)],isha:[Math.min(...errors),Math.max(...errors)],forecast:forecast.digest("hex")});
 console.log(method,month,counts.map(a=>a[1]+"/"+a[3]).join(" "),history.at(-1).gap,history.at(-1).isha);
}
writeFileSync("site/calendar/review/gulf100.json",JSON.stringify({keys,east,west,compared,pdf,manama,history},null,2)+"\n");
