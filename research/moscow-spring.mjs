// Retrospective only. The anchors were identified from these spring tables.
// Do not extrapolate this rule through summer or into other Russian regions.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { calculatePrayerEvents as calc } from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0]);
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const moscow={method:"russia",latitude:55.741469,longitude:37.615561,timezone:"Europe/Moscow"};
function replay(id,path,first,digest){
 const rows=readFileSync(path,"utf8").trim().split(/\r?\n/);
 assert.equal(rows.length,30);
 assert.equal(createHash("sha256").update(rows.join("\n")+"\n").digest("hex"),digest);
 const year=first.slice(0,4);
 const start=year+"-04-24";
 const morning=minute(calc({...moscow,date:start}).fajr.time);
 const night=minute(calc({...moscow,date:year+"-04-26",highLatitude:"half"}).isha.time);
 const events=empty(),baseline=empty();
 let lost=0,exactLost=0;
 for(const [index,line] of rows.entries()){
   const [date,...clocks]=line.split(",");
   assert.equal(date,new Date(Date.parse(first)+86400000*index).toISOString().slice(0,10));
   assert.equal(clocks.length,6);
   const times=calc({...moscow,date});
   const base=keys.map(k=>minute(times[k].time));
   const [fajr,sunrise,noon,asr,maghrib,isha]=base;
   const days=(Date.parse(date)-Date.parse(start))/86400000;
   const trial=[
     days>=0?Math.min(morning-days,sunrise-120):fajr,
     sunrise,noon+1,asr,maghrib,
     days>=2?Math.max(night+1+(days-2),maghrib+120):isha+1,
   ];
   assert.ok(trial.every((t,i)=>t>=0&&t<1440&&(!i||t>trial[i-1])));
   for(const [i,t] of clocks.entries()){
     const old=base[i]-minute(t),after=trial[i]-minute(t);
     for(const [data,d] of [[baseline,old],[events,after]]){
       data[i][0]++;
       data[i][1]+=+(d===0);
       data[i][2]+=+(Math.abs(d)<=1);
     }
     lost+=+(Math.abs(old)<=1&&Math.abs(after)>1);
     exactLost+=+(old===0&&after!==0);
   }
 }
 return {id,days:rows.length,events,baseline,lost,exactLost};
}
const results=[
 replay("moscow26",process.argv[4],"2026-04-01","e2178e1ab078b344e7826dd3d293db4ddecbea9493ece55cb08a7d33f3de1b16"),
 replay("moscow21",process.argv[2],"2021-04-13","8d5912f0372000bdd4cd522dc3dc037662bc02e744cdc1543712369f8870148c"),
 replay("moscow20",process.argv[3],"2020-04-24","beb7ac0fdf1bfaff58f78f50cad308af7920eebb9b518f2c71d20b1b8c7d6f85")
];
console.log(results.map(t=>[t.id,t.lost,t.exactLost,t.events.map(e=>e[2])]));
writeFileSync(new URL("../site/calendar/review/moscow-spring.json",import.meta.url),JSON.stringify(results)+"\n");
