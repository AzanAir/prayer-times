import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial as trial} from "../dist/index.js";
import {keys,times} from "./moscow110-plan.mjs";
import {predictions,revised} from "./moscow136-plan.mjs";
const hash=x=>createHash("sha256").update(x).digest("hex");
const dir="test-data/private/swarm/moscow136/";
const stats=()=>({days:0,base:keys.map(()=>[0,0,0,0]),first:keys.map(()=>[0,0,0,0]),safe:keys.map(()=>[0,0,0,0]),worse:keys.map(()=>0),improved:keys.map(()=>0)});
const years=[2021,2020].map(year=>{
 const raw=read(dir+(year===2021?"days.json":"days20.json"));
 assert.equal(hash(raw),year===2021?"ddd9edfdec12c2a4246d3b251ab247544671e3a53e653db6d52a1d84a2f44ff1":"8e89138221948979a4906fc1763ea994d6b0d99cf06ee267bd20f8514a0edde8");
 const table=JSON.parse(raw);
 const old=read(dir+(year===2021?"../../0.5.0/russia/629V5.csv":"../years47/ru20.csv"),"utf8").trim().split("\n").filter(l=>!l.startsWith("date,"));
 const overlap=new Set(),diff=[];
 for(const line of old){
  const [date,...cells]=line.split(",");
  if(cells.length===7)assert.equal(cells.pop(),"0");
  assert.equal(cells.length,6);
  overlap.add(date);
  cells.forEach((v,j)=>{
   const delta=parseInt(v)*60+Number(v.slice(-2))-table[date][j];
   if(delta)diff.push({date,key:keys[j],delta});
  });
 }
 assert.equal(overlap.size,30);
 const original=predictions(year),final=revised(year);
 const plan=hash(JSON.stringify(original)),digest=hash(JSON.stringify(final));
 assert.equal(plan,hash(read(dir+year+"-plan.json")));
 assert.equal(digest,hash(read(dir+year+"-revised.json")));
 const total=stats(),extra=stats(),months=Array.from({length:12},stats);
 for(const [i,[date,base,safe]] of final.entries()){
  assert.deepEqual(times(trial({date,mode:"retain-close"})),safe);
  for(const r of [total,months[Number(date.slice(5,7))-1],...(overlap.has(date)?[]:[extra])]){
   r.days++;
   table[date].forEach((v,j)=>{
    for(const [key,a] of [["base",base],["first",original[i][2]],["safe",safe]])for(let t=0;t<4;t++)r[key][j][t]+=+(Math.abs(a[j]-v)<=t);
    r.worse[j]+=+(Math.abs(safe[j]-v)>Math.abs(base[j]-v));
    r.improved[j]+=+(Math.abs(safe[j]-v)<Math.abs(base[j]-v));
   });
  }
 }
 console.log(year,total.safe,extra.days,extra.safe,total.worse,diff.length,diff.slice(0,4));
 return {year,plan,digest,total,extra,months,diff,url:"https://www.dummo.ru/files/praytime"+year+".pdf",source:hash(read(dir+year+".pdf"))};
});
write("site/calendar/review/moscow136.json",JSON.stringify({keys,years})+"\n");
