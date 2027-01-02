import {readFileSync} from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {experimentalMinutes,missingModelDawn} from "../dist/turkey.js";

const {rows,keys}=JSON.parse(readFileSync(new URL("../site/calendar/review/ufa63.json",import.meta.url)));
const row=(id,label)=>rows.find(r=>r.id===id&&r.label===label);
const sum=(r,fn)=>r.scores.reduce((n,s)=>n+fn(s),0);
const days=Array.from({length:365},(_,i)=>Date.UTC(2027,0,1+i)/86400000);
test("The two Russian urban probes retain the original daytime clocks and all prior matches",()=>{
 for(const [id,n,exactLost,urban] of [["3PTX2",275,11,"CityHall"],["W4RQX",52,7,"MosRegData"]]){
  const a=row(id,"base"),b=row(id,"seasonal");
  assert.equal(sum(a,s=>365-s.counts[3]),n);
  assert.equal(sum(row(id,urban),s=>s.lost[0]),exactLost);
  assert.equal(sum(b,s=>s.gained),n);
  assert.deepEqual(b.changed.slice(1,5),[0,0,0,0]);
  assert.ok(b.scores.every(s=>s.counts[3]===365&&s.worse===0&&s.lost.every(v=>v===0)));
  const controls=rows.filter(r=>r.id===id&&r.label.startsWith("seasonal-"));
  assert.equal(controls.length,3);
  assert.ok(controls.every(r=>r.scores[0].counts[3]<362));
 }
 assert.equal(row("VG6LA","autumn").scores[0].gained,5);
 assert.equal(sum(row("VG6LA","autumn"),s=>s.worse),0);
});
test("Recompute both seasonal comparisons without the private clocks",()=>{
 for(const [id,timezone] of [["3PTX2","Asia/Yekaterinburg"],["W4RQX","Europe/Moscow"]]){
  const a=row(id,"base"),b=row(id,"seasonal");
  const series=point=>days.map(day=>{
   const date=new Date(day*86400000).toISOString().slice(0,10);
   const p=calculateDiyanetEstimate({date,latitude:point.latitude,longitude:point.longitude,timezone,countryCode:"RU",diyanetProfile:"world",polar:"seasonal"});
   return [date,keys.map(k=>p[k].utcMinute)];
  });
  const point=series(a),city=series(b),digest=createHash("sha256");
  for(const [i,day] of days.entries()){
   const [date,values]=point[i];
   const raw=missingModelDawn(day,a.latitude,a.longitude)?null:experimentalMinutes(day,a.latitude,a.longitude,false,"solar-16");
   if(values[0]!==raw?.[0])values[0]=Math.min(values[0],city[i][1][0]);
   if(values[5]!==raw?.[5])values[5]=Math.max(values[5],city[i][1][5]);
   assert.ok(values.every((v,k)=>!k||v>values[k-1]));
   digest.update(JSON.stringify([date,values]));
  }
  assert.equal(digest.digest("hex"),b.digest);
 }
});
