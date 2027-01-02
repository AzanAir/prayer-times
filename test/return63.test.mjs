import test from "node:test";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {calculator} from "./calculator-helper.mjs";
import report from "../site/calendar/review/return63.json" with {type:"json"};
const {points,variants,keys,world,years,recovered}=report;
const run=(p,date,diyanetDawnTransition,extra={})=>calc({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition,...extra});
test("Autumn estimates preserve close UTC minutes and isolate the other five events",()=>{
 const restored=[];
 for(const point of points){
  let changes=0;
  for(let i=0;i<365;i++){
   const date=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
   const [base,extended,selected]=variants.map(mode=>run(point,date,mode));
   const delta=Math.abs(base.fajr.utcMinute-extended.fajr.utcMinute);
   changes+=+(delta>1);
   assert.deepEqual(selected.fajr,(delta>1?extended:base).fajr);
   assert.deepEqual(selected.imsak,selected.fajr);
   for(const k of keys.slice(1))assert.deepEqual(selected[k],base[k]);
   if(recovered.some(r=>r.id===point.id&&r.date===date)){
    assert.equal(delta,1);
    restored.push([point.id,date]);
   }
  }
  assert.equal(changes,report.changed.find(r=>r.id===point.id).changed);
 }
 assert.equal(restored.length,22);
 assert.equal(points.length,21);
});
test("Autumn replay separates 2027 calendar scores from continuity in twelve years",()=>{
 assert.deepEqual(world.map(s=>s.n),[273750,273750,273750,273750,273587,273750]);
 assert.deepEqual(world[0].gain,[138,163,74,43]);
 assert.ok(world.every(s=>!s.worse&&s.loss.every(n=>n===0)));
 assert.deepEqual(world.map(s=>s.changed),[181,0,0,0,0,0]);
 assert.deepEqual(report.pairs.slice(1),[[71,56,57],[32,27,27],[26,23,23]]);
 assert.deepEqual(report.changed.filter(r=>r.base[3]<362&&r.selected[3]===365).map(r=>r.id),["ETBMX","39R3H","VG6LA"]);
 assert.equal(years.reduce((n,r)=>n+r.days,0),127107);
 assert.ok(years.every((r,i)=>r.year===2025+i&&r.sites===29&&r.minGap>0));
 assert.deepEqual(variants.map((_,k)=>Math.max(...years.map(r=>r.maxJump[k]))),[21,4,5]);
});
test("Inuvik opt-in, validation, cache and bilingual calculator",()=>{
 const p=points.find(p=>p.id==="ETBMX"),d="2027-10-04";
 const before=run(p,d);
 assert.equal(before.fajr.time,"06:00");
 assert.equal(run(p,d,variants[2]).fajr.time,"06:13");
 assert.deepEqual(run(p,d),before);
 for(const patch of [{polar:"unresolved"},{diyanetProfile:undefined}])assert.throws(()=>run(p,d,variants[2],patch));
 for(const lang of ["tr","en"]){
  const {get}=calculator("?autumn=ETBMX",lang);
  assert.equal(get("worldPolicy").value,variants[2]);
  assert.equal(get("date").value,d);
  assert.match(get("times").innerHTML,/06:13/);
 }
});
