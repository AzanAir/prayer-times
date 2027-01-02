import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial as trial,calculatePrayerEvents as calc} from "../dist/index.js";
import {keys,point,times} from "./moscow110-plan.mjs";
const hash=x=>createHash("sha256").update(x).digest("hex");
const dir="test-data/private/swarm/moscow135/";
const raw=read(dir+"days.json");
assert.equal(hash(raw),"da316d40282f17544a47529c0f44cca8b9bec6adc64bd5c5850430af9535bd79");
const year=JSON.parse(raw);
const differences=[];
const poster=read(dir+"../moscow54/ru22.txt","utf8").trim().split("\n");
assert.equal(poster.length,32);
poster.forEach((line,i)=>{
 const date=new Date(Date.UTC(2022,3,i+1)).toISOString().slice(0,10);
 const cells=line.split(" ");
 assert.equal(cells.length,6);
 cells.forEach((c,j)=>{
  const delta=Number(c.slice(0,2))*60+Number(c.slice(-2))-year[date][j];
  if(delta)differences.push({date,event:keys[j],delta});
 });
});
assert.deepEqual(differences,[]);
let overlap=poster.length;
for(const [i,name] of ["90/jun22","90/jul22","101/aug","101/sep","101/oct","101/nov","101/dec"].entries()){
 const lines=read(dir+"../moscow"+name+".txt","utf8").trim().split("\n");
 assert.equal(lines.length,new Date(Date.UTC(2022,6+i,0)).getUTCDate());
 lines.forEach((s,j)=>{
  const date=new Date(Date.UTC(2022,5+i,1+j)).toISOString().slice(0,10);
  assert.deepEqual(s.split(" ").map(t=>Number(t.slice(0,2))*60+Number(t.slice(-2))),year[date],date);
  overlap++;
 });
}
assert.equal(overlap,246);
const stats=()=>({days:0,base:keys.map(()=>[0,0,0,0]),safe:keys.map(()=>[0,0,0,0]),worse:keys.map(()=>0),improved:keys.map(()=>0)});
const total=stats(),extra=stats(),months=Array.from({length:12},stats),values=[];
for(const [date,clocks] of Object.entries(year)){
 const base=times(calc({...point,date})),safe=times(trial({date,mode:"retain-close"}));
 const fresh=date<"2022-04-01"||(date>="2022-05-03"&&date<"2022-06-01");
 values.push([date,base,safe]);
 for(const r of [total,months[Number(date.slice(5,7))-1],...(fresh?[extra]:[])]){
  r.days++;
  clocks.forEach((v,j)=>{
   const a=Math.abs(base[j]-v),b=Math.abs(safe[j]-v);
   for(let t=0;t<4;t++){r.base[j][t]+=+(a<=t);r.safe[j][t]+=+(b<=t)}
   r.worse[j]+=+(b>a);r.improved[j]+=+(b<a);
  });
 }
}
const first=hash(JSON.stringify(values.map(r=>r[2])));
assert.equal(first,"7b649a9fdfcd21330d9ec614f7bda978fd964c3631725e95b9f08a9913aaf1c2");
console.log(total,extra,differences);
write("site/calendar/review/moscow135.json",JSON.stringify({keys,total,extra,months,differences,overlap,first,digest:hash(JSON.stringify(values)),url:"https://www.dummo.ru/files/praytime2022.pdf",source:hash(read(dir+"2022.pdf"))},null,2)+"\n");
