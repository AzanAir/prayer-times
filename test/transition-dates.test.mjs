import test from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
import {inspectDiyanetDawn,calculateDiyanetEstimate} from "../dist/index.js";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const years=read("transition-dates"),screen=read("combined-screen"),rows=years.flatMap(y=>y.rows);
test("The transition date audit keeps absent dawns outside the crossing denominator",()=>{
 assert.equal(years.length,12);
 assert.equal(rows.length,82);
 assert.equal(new Set(rows.map(r=>r.id)).size,18);
 for(const [i,y] of years.entries()){
  assert.deepEqual([y.year,y.changed,y.sites],[2025+i,screen[i].changed,screen[i].sites]);
  assert.deepEqual(y.changedDate,[y.rows.length,0]);
  assert.equal(y.absent,y.rows.filter(r=>!r.crossing).length);
  assert.equal(y.within60,0);
 }
 assert.equal(rows.filter(r=>!r.crossing).length,31);
 for(const r of rows){
  assert.ok(r.interval>=152&&r.reduction>0&&r.reduction<=157);
  if(!r.crossing){assert.equal(r.offsetSeconds,undefined);continue;}
  assert.deepEqual(r.crossingDates,[-1,-1]);
  assert.ok(r.differenceSeconds<1.11);
  assert.ok(r.offsetSeconds.every(x=>x>106&&x<537));
 }
});
const catalog=process.env.AZANAIR_CATALOG_URL||new URL("../../location-catalog/index.mjs",import.meta.url);
test("Moving-Sun estimates retain the previous evening and solar inspection reports uncertainty",{
 skip:!process.env.AZANAIR_CATALOG_URL&&!existsSync(catalog)&&"Requires sibling catalog"
},async()=>{
 const {locations}=await import(catalog);
 const points=new Map(locations.map(p=>[p.id,p]));
 const uncertain=[];
 for(const r of rows){
  const options={...points.get(r.id),date:r.date,diyanetProfile:"world",polar:"seasonal"};
  const base=calculateDiyanetEstimate(options).fajr;
  const {estimate,solar,status}=inspectDiyanetDawn({...options,diyanetDawnTransition:"moving-sun-first"});
  assert.deepEqual([base.dayOffset,estimate.dayOffset,estimate.estimated],[0,-1,true]);
  assert.equal(base.utcMinute-estimate.utcMinute,r.reduction);
  if(status==="uncertain")uncertain.push([r.id,r.date]);
  assert.equal(status==="crossing",r.crossing);
  if(!r.crossing){assert.equal(solar,null);continue;}
  assert.equal(solar.dayOffset,-1);
  for(const seconds of r.offsetSeconds)
   assert.ok(Math.abs((estimate.utcMinute-solar.utcMinute)*60-seconds)<45);
 }
 assert.deepEqual(uncertain,[["TAGT7","2028-08-07"]]);
});
