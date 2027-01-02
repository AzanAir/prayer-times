import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc} from "../dist/index.js";
import report from "../site/calendar/review/karachi93.json" with {type:"json"};
import old from "../site/calendar/review/karachi58.json" with {type:"json"};
import banuri from "../site/calendar/review/karachi48.json" with {type:"json"};
test("Pakistan second-resolution comparison preserves all six columns and earlier Dhuhr checks",()=>{
 const {rows,paired,zawal}=report;
 assert.equal(new Set(rows.map(r=>r.id+r.year)).size,6);
 assert.equal(new Set(rows.map(r=>r.id)).size,5);
 assert.deepEqual(zawal,{min:-4,max:55,earlier:1,equal:0,later:30});
 for(const r of rows){
  const {latitude,longitude,timezone,year}=r;
  const forecast=Array.from({length:31},(_,i)=>{
   const date=year+"-12-"+String(i+1).padStart(2,"0");
   const e=calc({method:"karachi",madhab:"hanafi",date,latitude,longitude,timezone});
   return [date,...banuri.keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+300)];
  });
  assert.equal(createHash("sha256").update(JSON.stringify(forecast)).digest("hex"),r.forecast);
  assert.deepEqual(r.scores.map(s=>s.key),banuri.keys);
  assert.ok(r.scores.every(s=>s.within[3]===31&&Math.max(s.max,-s.min)<=180));
  assert.equal(r.scores[2].within[1],31);
  const prior=old.rows.find(p=>p.digest===r.digest);
  if(r.year===2027&&["Z48SR","VSUY9"].includes(r.id)){
   assert.deepEqual(prior.roundedMinutes,r.scores[2].rounded);
   assert.deepEqual(prior.absoluteSeconds,r.scores[2].within.slice(1));
  }
 }
 assert.equal(rows.reduce((n,r)=>n+r.scores[2].plusOne[1],0),160);
 assert.deepEqual(paired.map(p=>p.banuri?.lost??null),[0,3,null,22,14,0]);
 assert.deepEqual(paired.map(p=>p.dawat.before),[159,19,186,0,14,186]);
 assert.deepEqual(paired.map(p=>p.dawat.after),[159,162,186,132,169,186]);
 assert.ok(banuri.banuri.every(row=>row.hits[2]===null));
});
