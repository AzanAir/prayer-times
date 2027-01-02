import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial as trial,calculatePrayerEvents as calc} from "../dist/index.js";
import {keys,point,times,predict} from "./moscow110-plan.mjs";
const hash=x=>createHash("sha256").update(x).digest("hex");
const dir="test-data/private/swarm/";
const raw=read(dir+"moscow134/days.json");
assert.equal(hash(raw),"fcb0d01c3e59ae41527164aa5498325f242e0ecb03770edda46d11c7e27a0aaa");
const year=JSON.parse(raw);
let overlap=0;
for(const line of read(dir+"russia48/ru23.csv","utf8").trim().split("\n")){
 const [date,...cells]=line.split(",");
 assert.deepEqual(year[date],cells.map(c=>Number(c.slice(0,2))*60+Number(c.slice(-2))));
 overlap++;
}
assert.equal(overlap,30);
const stats=()=>({days:0,base:keys.map(()=>[0,0,0,0]),safe:keys.map(()=>[0,0,0,0]),worse:keys.map(()=>0),improved:keys.map(()=>0)});
const total=stats(),extra=stats(),outliers=[],values=[];
for(const [date,clocks] of Object.entries(year)){
 const base=times(calc({...point,date})),safe=times(trial({date,mode:"retain-close"}));
 const fresh=date>="2023-04-22"&&date<="2023-04-30";
 if(fresh)assert.deepEqual(safe,predict(date,118).safe);
 values.push([date,base,safe]);
 for(const r of fresh?[total,extra]:[total]){
  r.days++;
  clocks.forEach((v,j)=>{
   const a=Math.abs(base[j]-v),b=Math.abs(safe[j]-v);
   for(let t=0;t<4;t++){r.base[j][t]+=+(a<=t);r.safe[j][t]+=+(b<=t)}
   r.worse[j]+=+(b>a);r.improved[j]+=+(b<a);
   if(r===total&&(b>2||b>a))outliers.push({date,event:keys[j],delta:safe[j]-v});
  });
 }
}
console.log(total,extra,outliers.slice(0,4));
write("site/calendar/review/moscow134-year.json",JSON.stringify({keys,overlap,total,extra,outliers,digest:hash(JSON.stringify(values)),url:"https://www.dummo.ru/files/praytime2023.pdf",source:hash(read(dir+"moscow134/2023.pdf"))},null,2)+"\n");
