import assert from "node:assert/strict";
import {readFileSync as read, writeFileSync} from "node:fs";
import {inspectDiyanetDawn as inspect} from "../dist/index.js";
const points=new Map(JSON.parse(read(new URL("../../location-catalog/locations.json",import.meta.url))).map(p=>[p.id,p]));
const lines=path=>read(path,"utf8").trim().split(/\r?\n/);
const changed=new Map();
for(const {id,changes} of lines(process.argv[2]).map(JSON.parse))
 for(const row of changes)changed.set(id+row.date,row);
assert.equal(changed.size,836);
const calendar=new Map();
for(const row of lines(process.argv[4]).map(JSON.parse)){
 if(row.id!=="7JHLD")continue;
 calendar.set(row.date,Date.parse(row.date)/60000+row.utc[0]-row.diff[0]);
}
assert.equal(calendar.size,365);
function empty(){
 return {days:0,direct:0,absent:0,uncertain:0,withheld:0,spurious:0,missed:0,matched:[0,0,0],gain:[0,0,0],loss:[0,0,0],maxSeconds:0};
}
const results={full:empty(),changed:empty(),byYear:{},calendar:{all:0,estimate:[0,0,0],available:0,solar:[0,0,0],lost:[0,0,0]}};
const seen=new Set();
for(const line of lines(process.argv[3])){
 const [id,date,depth,reference]=line.split(",");
 assert.ok(!seen.has(id+date));seen.add(id+date);
 const p=points.get(id);
 const {estimate,solar,status}=inspect({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"pre-midnight"});
 const row=changed.get(id+date);
 const targets=[results.full];
 if(row){
   assert.equal(row.trial,estimate.utcMinute);
   targets.push(results.changed,results.byYear[date.slice(0,4)]??=empty());
 }
 const exists=reference!=="None";
 assert.equal(+depth>=18,exists);
 for(const target of targets){
   target.days++;
   target.direct+=+exists;
   target.absent+=+(status==="absent");
   target.uncertain+=+(status==="uncertain");
   target.withheld+=+(status==="uncertain"&&exists);
   target.spurious+=+(!exists&&!!solar);
   target.missed+=+(exists&&status==="absent");
   if(exists){
     for(let i=0;i<3;i++){
       const prior=Math.abs(estimate.utcMinute-Number(reference))<=i+1;
       const next=solar!==null&&Math.abs(solar.utcMinute-Number(reference))<=i+1;
       target.gain[i]+=+(!prior&&next);
       target.loss[i]+=+(prior&&!next);
     }
   }
   if(exists&&solar){
     const delta=Math.abs(solar.utcMinute-Number(reference));
     target.maxSeconds=Math.max(target.maxSeconds,Math.ceil(delta*60));
     for(let i=0;i<3;i++)target.matched[i]+=+(delta<=i+1);
   }
 }
 if(id==="7JHLD"&&calendar.has(date)){
   const r=results.calendar;
   r.all++;r.available+=+!!solar;
   for(let i=0;i<3;i++){
     const error=v=>Math.abs((v.utcMinute-calendar.get(date)+2160)%1440-720);
     const ok=error(estimate)<=i+1;
     r.estimate[i]+=+ok;
     if(solar){
       r.solar[i]+=+(error(solar)<=i+1);
       r.lost[i]+=+(ok&&error(solar)>i+1);
     }
   }
 }
}
assert.equal(results.full.days,13*1461);
assert.equal(results.changed.days,836);
console.log(results);
writeFileSync(new URL("../site/calendar/review/dawn-inspection.json",import.meta.url),JSON.stringify(results,null,2)+"\n");
