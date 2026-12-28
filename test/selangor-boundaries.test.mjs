import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const edges=read("selangor-boundaries"),days=read("selangor-crossings");
test("The full district vertex replay retains every original schedule and date",()=>{
 const original=read("selangor-codes");
 const [federal,...areas]=edges;
 assert.equal(federal.area,"WLY01");
 assert.equal(federal.vertices,208);
 assert.deepEqual(federal.events.map(e=>e.pair),read("malaysia-catalog-2027").find(r=>r.area==="WLY01").trial);
 assert.equal(areas.length,9);
 assert.equal(new Set(areas.map(r=>r.area)).size,9);
 for(const r of areas)
  assert.deepEqual(r.events.map(e=>e.pair),original.find(v=>v.area===r.area).events);
 assert.equal(areas.reduce((n,r)=>n+r.vertices,0),1614);
 assert.equal(edges.flatMap(r=>r.events).reduce((n,r)=>n+r.changed,0),603);
 for(const r of edges){
  for(const [i,e] of r.events.entries()){
   assert.ok(e.maxShift<=1);
   assert.equal(e.all[2],365);
   assert.equal(e.all[3],365);
   assert.equal(e.all[1],365-(i===0?r.misses.length:0));
   if(r.area!=="klang")assert.equal(e.lost[1],0);
  }
 }
 assert.equal(areas.find(r=>r.area==="klang").events[0].lost[1],9);
});
test("All 14 failed dawns have independent 18 degree checks with the original five retained",()=>{
 const misses=edges.flatMap(r=>r.misses.map(m=>({...m,area:r.area})));
 assert.equal(days.length,14);
 assert.equal(misses.filter(r=>r.before===2).length,5);
 assert.equal(misses.filter(r=>r.before===1&&r.area==="klang").length,9);
 assert.deepEqual(misses.map(r=>r.area+r.date),days.map(r=>r.area+r.date));
 for(const [i,r] of days.entries()){
  assert.equal(misses[i].key,"fajr");
  assert.equal(misses[i].after,2);
  assert.ok(r.over60>0&&r.over60<=r.after);
  for(const check of [r.latest,r.western])assert.ok(Math.abs(check.ephem-check.jpl)<0.17);
  for(const k of ["ephem","jpl"]){
   assert.ok(r.latest[k]>60);
   if(misses[i].before===2)assert.ok(r.western[k]>60);
  }
 }
});
