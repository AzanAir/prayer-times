import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {inspectDiyanetDawn,calculateDiyanetEstimate} from "../dist/index.js";
const points=new Map(JSON.parse(read(new URL("../../location-catalog/locations.json",import.meta.url))).map(p=>[p.id,p]));
const seen=new Set(),summary={};
for(const line of read(process.argv[2],"utf8").trim().split(/\r?\n/)){
 const [id,date,day,depth,t]=line.split(",");
 assert.ok(!seen.has(id+date));seen.add(id+date);
 assert.equal(t!=="None",Number(depth)>=18);
 const r=summary[date]??={days:0,direct:0,matched:0,uncertain:0,withheld:0,absent:0,unresolved:[],maxSeconds:0};
 r.days++;
 const o={...points.get(id),date,diyanetProfile:"world",polar:"seasonal"};
 const exists=t!=="None";
 r.direct+=+exists;
 let inspection;
 try {inspection=inspectDiyanetDawn(o)}
 catch(e){
   assert.equal(e.message,"local_prayer_unresolved");
   assert.throws(()=>calculateDiyanetEstimate(o),/local_prayer_unresolved/);
   assert.ok(!exists);
   r.unresolved.push(id);
   continue;
 }
 const {estimate,solar,status}=inspection;
 assert.deepEqual(estimate,calculateDiyanetEstimate(o).fajr);
 assert.ok(Math.abs(inspection.depth-Number(depth))<0.02,id+" "+date+" "+day);
 r.uncertain+=+(status==="uncertain");
 r.withheld+=+(status==="uncertain"&&exists);
 r.absent+=+(status==="absent");
 if(status==="absent")assert.ok(!exists);
 if(solar){
   assert.ok(exists);
   const seconds=60*Math.abs(solar.utcMinute-Number(t));
   r.matched+=+(seconds<=60);
   r.maxSeconds=Math.max(r.maxSeconds,Math.ceil(seconds));
 }
}
assert.equal(seen.size,8490*4);
assert.ok(Object.values(summary).every(r=>r.days===8490));
writeFileSync(new URL("../site/calendar/review/dawn-catalog.json",import.meta.url),JSON.stringify(summary,null,2)+"\n");
console.log(summary);
