import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {keys} from "./moscow110-plan.mjs";
import {fixed} from "./moscow139-plan.mjs";
const hash=x=>createHash("sha256").update(x).digest("hex");
const dir="test-data/private/swarm/";
const plan=read(dir+"moscow139/plan.json");
assert.equal(hash(plan),"086b75e7c9308e21ec2ad3588ef6a76671912b32904e55543db3fd346c6b71cd");
assert.deepEqual(JSON.parse(plan),fixed(2018));
const years=["moscow139/days","moscow138/days","moscow136/days20","moscow136/days"].map((file,i)=>{
 const year=2018+i,raw=read(dir+file+".json"),table=JSON.parse(raw);
 if(!i)assert.equal(hash(raw),"dfaaeeb6e24a4942ad4475eff010880a3f8d80cf21d79be86005491ce034ee06");
 const rows=fixed(year);
 assert.deepEqual(rows.map(row=>row[0]),Object.keys(table).sort());
 const scores=keys.map((event,k)=>{
  const scores=Array.from({length:3},()=>[0,0,0,0]);
  let worse=0,better=0,worseThanPoint=0;
  const misses=[];
  for(const [date,...arr] of rows){
   const diff=arr.map(a=>Math.abs(a[k]-table[date][k]));
   diff.forEach((v,j)=>scores[j].forEach((_,n)=>scores[j][n]+=Number(v<=n)));
   if(diff[2]>diff[1])worse++;
   if(diff[2]<diff[1])better++;
   if(diff[2]>diff[0])worseThanPoint++;
   if(diff[2]>3)misses.push(date);
  }
  const [base,original,candidate]=scores;
  return {event,base,original,candidate,worse,better,worseThanPoint,firstMiss:misses.at(0),lastMiss:misses.at(-1)};
 });
 return {year,url:"https://www.dummo.ru/files/praytime"+year+".pdf",days:rows.length,source:hash(raw),digest:hash(JSON.stringify(rows)),scores};
});
import {cover} from "./moscow139-plan.mjs";
import {calculateMoscowTimetableTrial as trial} from "../dist/index.js";
import {times} from "./moscow110-plan.mjs";
const spring=["moscow139/days","moscow138/days","moscow136/days20","moscow136/days","moscow135/days"].map((file,i)=>{
 const year=2018+i,raw=read(dir+file+".json"),table=JSON.parse(raw);
 const rows=cover(year);
 const original=[0,0,0,0],candidate=[0,0,0,0];
 let worse=0,better=0,worseThanPoint=0;
 for(const [date,b,c,f] of rows){
  if(year>=2020)assert.equal(c,times(trial({date,mode:"retain-close"}))[0],date);
  const x=Math.abs(c-table[date][0]),y=Math.abs(f-table[date][0]);
  if(y>x)worse++;
  if(y<x)better++;
  if(y>Math.abs(b-table[date][0]))worseThanPoint++;
  for(let n=0;n<=3;n++){
   original[n]+=Number(x<=n);
   candidate[n]+=Number(y<=n);
  }
 }
 return {year,days:rows.length,source:hash(raw),digest:hash(JSON.stringify(rows)),original,candidate,worse,better,worseThanPoint};
});
writeFileSync("site/calendar/review/moscow139.json",JSON.stringify({years,spring})+"\n");
for(const r of spring)console.log(r.year,r.days,r.original,r.candidate,r.worse,r.better,r.worseThanPoint);
