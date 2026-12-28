// Fixed geographic inputs and published month boundaries. No observed time is a predictor.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateJakimHistoricalZone,calculateJakimZoneEvents,explainPrayerEvents} from "../dist/index.js";
import {createHash} from "node:crypto";
import refs from "./malaysia-jupem.json" with {type:"json"};
import controls from "./kedah-controls.json" with {type:"json"};
import prior from "../site/calendar/review/seasonal-controls.json" with {type:"json"};
const [primary,archive,extra,holdout]=process.argv.slice(2);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const dms=([d,m,s])=>d+m/60+s/3600;
const mins=t=>parseInt(t)*60+Number(t.slice(3,5));
const cache=new Map();
function schedule(zone,date){
 const key=zone+date;
 if(cache.has(key))return cache.get(key);
 const points=(controls[zone]??refs[zone]).points.map(([a,b])=>({latitude:dms(a),longitude:dms(b)}));
 const perPoint=points.map(p=>explainPrayerEvents({...p,date,method:"jakim",timezone:"Asia/Kuala_Lumpur"}).details);
 const zoneTimes=calculateJakimZoneEvents({date,points});
 const result=keys.map((event,i)=>({
  raw:(i===1?Math.min:Math.max)(...perPoint.map(p=>p[event].baseUtcMs))/60000,
  time:mins(zoneTimes[event].time)
 }));
 cache.set(key,result);
 return result;
}
function load(year,zone){
 if([2024,2026].includes(year)&&["KDH02","KDH05"].includes(zone)){
  const start=zone==="KDH02"?8:14;
  return readFileSync(primary+"/kedah"+year+".csv","utf8").trim().split("\n").map(line=>{
   const r=line.split(",");
   return [r[0],r[1],r.slice(start,start+6).map(Number)];
  });
 }
 const path=year===2023?holdout+"/"+zone+"-2023.json":year===2026?archive+"/"+zone+"-direct.json":extra+"/"+zone+"-"+year+".json";
 const bytes=readFileSync(path);
 if(year===2023)assert.equal(createHash("sha256").update(bytes).digest("hex"),zone==="KDH02"?
  "66322364f6df1c5454ec230e786dc2c0ebe5469c9a5a208639a1de6e779b2b14":
  "f37f6d425384b43e7bb9c93452cbbab021286fa287b69d8f3e8a6f5ceec20f2c");
 const data=JSON.parse(bytes);
 assert.equal(data.zone,zone);
 return data.prayerTime.map((r,j)=>{
  const d=new Date(Date.UTC(year,0,j+1));
  assert.equal(r.date,[String(d.getUTCDate()).padStart(2,"0"),"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[d.getUTCMonth()],year].join("-"));
  return [d.toISOString().slice(0,10),r.hijri,keys.map(k=>mins(r[k==="sunrise"?"syuruk":k]))];
 });
}
const results=[];
for(const {zone,year,days,daily,monthly} of [...prior.kedah,...["KDH02","KDH05"].map(zone=>({zone,year:2023,days:365}))]){
 const rows=load(year,zone);
 assert.equal(rows.length,days);
 const months=new Map();
 for(const [j,[date,hijri]] of rows.entries()){
  assert.equal(date,new Date(Date.UTC(year,0,j+1)).toISOString().slice(0,10));
  assert.match(hijri,/^14\d\d-\d\d-\d\d$/);
  const m=hijri.slice(0,7);
  if(!months.has(m))months.set(m,[]);
  months.get(m).push({j,base:schedule("KDH01",date),city:schedule(zone,date)});
 }
 const stats={};
 const supported=zone==="KDH02"&&year<=2026;
 const digest=createHash("sha256");
 const exceptions=[];
 const schedules=supported?rows.map(([date])=>calculateJakimHistoricalZone({zone,date})):[];
 if(supported){
  const calendar=JSON.parse(readFileSync(year===2026?primary+"/KDH01-direct.json":extra+"/../jakim/WLY01-"+year+".json"));
  assert.deepEqual(calendar.prayerTime.map(r=>r.hijri),rows.map(r=>r[1]));
 }
 const ordered=[...months.values()].flat();
 for(const group of months.values())keys.forEach((key,i)=>{
  const delta=group.map(r=>r.city[i].raw-r.base[i].raw);
  const rounded=group.map(r=>r.city[i].time-r.base[i].time);
  const extreme=i===1?Math.min:Math.max;
  const max=extreme(...delta);
  const choices={nearest:Math.round(max),rounded:extreme(...rounded),mean:Math.round(delta.reduce((a,b)=>a+b)/delta.length),outward:(i===1?Math.floor:Math.ceil)(max)};
  for(const {base,city,j} of group){
   const ref=rows[j][2][i];
   assert.ok(Number.isInteger(ref));
   const old=city[i].time;
   const local=ordered.slice(Math.max(j-14,0),j+15);
   const shift=Math.round(extreme(...local.map(r=>r.city[i].raw-r.base[i].raw)));
   const centered=base[i].time+shift;
   const asrOnly=i===3?base[i].time+choices.nearest:old;
   if(supported){
    const event=schedules[j][key];
    assert.equal(event.utcMinute-Date.parse(rows[j][0])/60000+480,asrOnly);
    assert.equal(event.estimated,i===3);
    if(Math.abs(asrOnly-ref)>1)exceptions.push([rows[j][0],key,asrOnly-ref]);
   }
   for(const [method,value] of Object.entries({daily:old,centered,asrOnly,...Object.fromEntries(Object.entries(choices).map(([k,v])=>[k,v+base[i].time]))})){
    const r=(stats[method]??=keys.map(()=>({hit:[0,0,0,0],loss:0,gain:0,exactLost:0})))[i];
    const a=Math.abs(old-ref),b=Math.abs(value-ref);
    r.hit.forEach((_,n)=>r.hit[n]+=+(b<=n));
    r.loss+=+(a<=1&&b>1);r.gain+=+(a>1&&b<=1);r.exactLost+=+(a===0&&b!==0);
   }
  }
 });
 if(daily)assert.deepEqual(stats.daily[3].hit,daily);
 if(monthly)assert.deepEqual(stats.nearest[3].hit,monthly);
 if(supported)for(const [j,[date]] of rows.entries()){
  const schedule=schedules[j];
  digest.update([date,...keys.map(k=>schedule[k].time)].join(",")+"\n");
 }
 results.push({zone,year,days,months:months.size,stats,...(supported?{digest:digest.digest("hex"),exceptions}:{})});
 console.log(zone,year,...Object.values(stats).map(s=>s.map(c=>days-c.hit[1]).join("/")));
}
writeFileSync(new URL("../site/calendar/review/kedah-monthly.json",import.meta.url),JSON.stringify(results)+"\n");
