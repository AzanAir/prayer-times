import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const spring=read("first-missing"),reference=read("first-missing-solar");
test("spring dawn comparison distinguishes uncertainty and absence on 892 nights",()=>{
 assert.equal(reference.length,892);
 assert.equal(new Set(reference.map(d=>d.id+d.date.slice(0,4))).size,892);
 for(const [year,r] of Object.entries(spring.stats)){
  const days=reference.filter(d=>d.date.startsWith(year));
  assert.equal(days.length,223);
  for(const status of ["absent","crossing","uncertain"])assert.equal(days.filter(d=>d.status===status).length,r[status]);
  for(const d of days){
   assert.deepEqual(d.jpl.map(Math.sign),d.ephem.map(Math.sign));
   assert.ok(d.jpl[1]>0);
   if(d.status==="absent")assert.ok(d.jpl[0]>0);
   if(d.status==="crossing"){
    assert.ok(d.jpl[0]<0);
    assert.ok(Number.isFinite(d.seconds)&&Math.abs(d.seconds)<30);
   }else assert.equal(d.seconds,null);
  }
 }
 assert.equal(reference.filter(d=>d.jpl[0]<0).length,88);
 assert.equal(reference.filter(d=>d.status==="crossing").length,32);
});
test("spring trials agree with the full raw comparison and keep duration gains separate",()=>{
 assert.deepEqual(spring.totals,read("annual-clock-refresh").summary.world.current);
 assert.deepEqual(spring.sites.map(s=>s.id).sort(),reference.filter(d=>d.date.startsWith("2027")&&d.status==="crossing").map(d=>d.id).sort());
 for(const t of spring.trials){
  const subset=spring.sites.filter(r=>(!t.onlyDawn||!r.both)&&(t.band===null||r.gap<=t.band));
  assert.equal(t.count,subset.length);
  t.events.forEach((v,i)=>{
   for(const kind of ["gain","loss"])for(let k=0;k<=3;k++)
    assert.equal(v[kind][k],subset.reduce((n,r)=>n+r.events[i][kind][k],0));
  });
 }
 const namir=spring.sites.find(r=>r.id==="Z9DYF");
 assert.deepEqual(namir.events.map(v=>v.gain[3]),[0,0,108,75]);
 const all=spring.trials.find(t=>t.band===null&&!t.onlyDawn);
 assert.deepEqual(all.events.slice(0,2).map(v=>[v.gain[1],v.loss[1],v.gain[3],v.loss[3]]),[[111,1278,12,1162],[99,1233,0,1105]]);
});
