// Look for candidates only. A shared residual cannot authorize a clock change.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
const dir=new URL("../site/calendar/review/",import.meta.url);
const places=JSON.parse(readFileSync(new URL("places.json",dir))).filter(p=>p.method!=="diyanet");
const result=[];
for(const method of new Set(places.map(p=>p.method))){
 const points=places.filter(p=>p.method===method);
 const rows=readFileSync(join(process.argv[2],method+".jsonl"),"utf8").trim().split(/\r?\n/).map(line=>JSON.parse(line));
 assert.equal(rows.length,points.reduce((s,p)=>s+p.days,0),method);
 const record={method,days:rows.length,partial:0,insufficient:0,candidates:[],largestAgreement:0};
 const counts=Array.from({length:6},()=>[0,0,0,0,0]);
 for(const {id,date,diff} of rows){
  assert.equal(diff.length,6);
  diff.forEach((v,i)=>{
   if(v===null)return;
   assert.ok(Number.isInteger(v));
   counts[i][0]++;
   for(let j=0;j<=3;j++)counts[i][1+j]+=+(Math.abs(v)<=j);
  });
  const available=diff.filter(v=>v!==null);
  if(available.length<6)record.partial++;
  if(available.length<3){record.insufficient++;continue}
  for(const shift of new Set(available.map(v=>15*Math.round(v/15)))){
   if(!shift)continue;
   const votes=available.filter(v=>Math.abs(v-shift)<=3).length;
   record.largestAgreement=Math.max(record.largestAgreement,votes);
   if(votes>=3)record.candidates.push({id,date,shift,votes});
  }
 }
 for(const [i,row] of counts.entries())assert.deepEqual(row,points.reduce((a,p)=>a.map((v,j)=>v+[...p.events[i],...p.windows[i]][j]),[0,0,0,0,0]),method);
 result.push(record);
}
console.log(result.map(r=>[r.method,r.days,r.partial,r.insufficient,r.largestAgreement,r.candidates.length]));
writeFileSync(new URL("other-clocks.json",dir),JSON.stringify(result)+"\n");
