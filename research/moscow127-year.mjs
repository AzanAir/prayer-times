import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateMoscowTimetableTrial as trial,calculatePrayerEvents as calc} from "../dist/index.js";
import {keys,point,times} from "./moscow110-plan.mjs";
const hash=x=>createHash("sha256").update(x).digest("hex");
export function read2024(){
const files={};
function lines(path){
 const b=read("test-data/private/swarm/"+path+".txt");files[path]=hash(b);
 return b.toString().trim().split("\n");
}
const split=s=>s.split(" ");
const block=lines("russia51/2024");
const dawn=lines("moscow57/fajr").find(l=>l.startsWith("2024-08 ")).split(" ").slice(1);
const monthData=[
 lines("moscow71/jan24").map(split),
 ...["feb24","mar24"].map(name=>lines("moscow127/"+name).map(s=>split(s).slice(1))),
 block.slice(block.indexOf("0401")+1,block.indexOf("0501")).map(split),
 block.slice(block.indexOf("0501")+1,block.indexOf("0701")).map(split),
 lines("moscow61/jun24").map(split),block.slice(block.indexOf("0701")+1).map(split),
 lines("moscow71aug/2024").map((l,i)=>[dawn[i],...split(l)]),
 ...["moscow72/2024","moscow76/oct24","moscow76/nov24","moscow77/dec24"].map(name=>lines(name).map(split))
];
const ids=[2324,2407,2508,2625,2800,2918,3030,3130,3205,3278,3356,3458];
return {monthData,files,ids};
}
if(import.meta.main){
const {monthData,files,ids}=read2024();
const tally=()=>keys.map(()=>[0,0,0,0]);
const scores=()=>({days:0,base:tally(),safe:tally(),raw:tally(),worse:keys.map(()=>0)});
const total=scores(),months=[],misses=[];
for(const [m,rows] of monthData.entries()){
 const r={month:m+1,url:"https://t.me/DUM_RF/"+ids[m],...scores()};
 assert.equal(rows.length,new Date(Date.UTC(2024,m+1,0)).getUTCDate());
 const output=[];
 for(const [i,t] of rows.entries()){
  const date=new Date(Date.UTC(2024,m,i+1)).toISOString().slice(0,10);
  assert.equal(t.length,6,date);
  const a=times(calc({...point,date})),b=times(trial({date})),c=times(trial({date,mode:"retain-close"}));
  output.push([date,a,b,c]);
  for(const s of [r,total])s.days++;
  for(const [j,clock] of t.entries()){
   assert.match(clock,/^[0-2]\d[0-5]\d$/);
   const v=Number(clock.slice(0,2))*60+Number(clock.slice(-2));
   if(Math.abs(c[j]-v)>3)misses.push({date,key:keys[j],delta:c[j]-v});
   for(const s of [r,total]){
    for(const [k,x] of [["base",a],["raw",b],["safe",c]])for(let n=0;n<4;n++)s[k][j][n]+=+(Math.abs(x[j]-v)<=n);
    s.worse[j]+=+(Math.abs(c[j]-v)>Math.abs(a[j]-v));
   }
  }
 }
 months.push({...r,digest:hash(JSON.stringify(output))});
}
console.log(total,misses.slice(0,6));
write("site/calendar/review/moscow127-year.json",JSON.stringify({keys,total,months,files,misses})+"\n");
}
