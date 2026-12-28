import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import {calculateDiyanetEstimate as calc,estimateDiyanetPrintedOffset as estimate} from "../dist/index.js";
const file=name=>readFileSync(new URL("../site/"+name,import.meta.url),"utf8");
const read=name=>JSON.parse(file("calendar/review/"+name+".json"));
const browser=runInNewContext(file("engine.js")+"\nAzanAir");
const p={latitude:9.56,longitude:44.06,timezone:"Africa/Mogadishu",countryCode:"SO"};
function sample(delta){
 return Array.from({length:7},(_,i)=>{
  const date="2027-01-0"+(i+1);
  const local=calc({...p,date,diyanetProfile:"world",polar:"seasonal"});
  const clock=k=>new Date((local[k].utcMinute+180+delta)*60000).toISOString().slice(11,16);
  return {date,sunrise:clock("sunrise"),dhuhr:clock("dhuhr"),maghrib:clock("maghrib")};
 });
}
test("Printed difference requires agreement and never models a zone change",()=>{
 for(const delta of [-60,-5,-4,-1,0,1,2,5,6,15,30,45,60]){
  const observations=sample(delta);
  const expected=Math.abs(delta)>=2&&Math.abs(delta)<=5?delta:null;
  for(const fn of [estimate,browser.estimateDiyanetPrintedOffset])assert.equal(fn({...p,observations}),expected);
 }
 const rows=sample(2);
 rows[0].sunrise=sample(4)[0].sunrise;
 assert.equal(estimate({...p,observations:rows}),null);
 const other=sample(3);
 assert.equal(estimate({...p,observations:sample(2).map((r,i)=>({...r,dhuhr:other[i].dhuhr}))}),null);
 for(const observations of [rows.slice(1),Array(7),rows.toReversed(),[{...rows[0],sunrise:"24:00"},...rows.slice(1)]])
  assert.throws(()=>estimate({...p,observations}),RangeError);
});
test("Printed differences are scored only on later dates and kept out of annual scores",()=>{
 const {annual,weekly,reduced}=read("printed-week");
 assert.equal(annual.groups.world.days,268337);
 assert.equal(weekly.groups.world.days,268315);
 assert.equal(annual.active,2);
 assert.equal(weekly.active,101);
 assert.deepEqual(weekly.changed.TMBJ3.shifts,{"-4":52});
 assert.deepEqual(weekly.changed.SXHWY.shifts,{"2":49});
 for(const r of [annual,weekly,reduced])assert.ok(r.groups.world.loss.flat().every(v=>v===0));
 for(const r of [...Object.values(annual.changed),...read("printed-week-solar")]){
  assert.equal(r.days,358);
  assert.ok(r.trial.every(c=>c[1]===358));
 }
 assert.equal(annual.groups.world.gain.reduce((s,c)=>s+c[1],0),4042);
 assert.equal(read("verified-clocks").summary.world.verified[0][0],273587);
});
test("Other calendar screening preserves incomplete records without assuming a zone error",()=>{
 const rows=read("other-clocks");
 assert.equal(new Set(rows.map(r=>r.method)).size,21);
 assert.equal(rows.reduce((s,r)=>s+r.days,0),9927);
 assert.equal(rows.reduce((s,r)=>s+r.insufficient,0),28);
 assert.ok(rows.every(r=>!r.candidates.length&&r.largestAgreement<3));
});
