import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createCatalogCalculator} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";

const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const r=read("doha61"),prior=read("qatar50");
test("The Doha winter sample is a separate year and the 22-day subset is not counted twice",()=>{
 assert.equal(prior.combinedDays,708);
 assert.deepEqual(r.point,prior.point);
 assert.deepEqual(r.keys,prior.keys);
 assert.deepEqual([r.start,r.end,r.total.days,r.sameSeason.days],["2024-12-02","2024-12-31",30,22]);
 assert.equal(r.digest,"a957f2c8707550daa73341ea8e95a520a6ccce88a47873f6ef8ffc7cc927f249");
 for(const [sample,matched,exact] of [[r.total,24,9],[r.sameSeason,16,6]]){
  const n=sample.days;
  assert.ok(sample.lost.flat().every(v=>v===0));
  assert.ok(sample.worse.every(v=>v===0));
  assert.deepEqual(sample.standard.slice(0,4),sample.upward.slice(0,4));
  for(const key of [4,5]){
   assert.deepEqual(sample.standard[key],[0,6,n,n]);
   assert.deepEqual(sample.fixed[key],[0,matched,n,n]);
   assert.deepEqual(sample.upward[key],[exact,n,n,n]);
  }
 }
});
test("Doha December 2024 is a research projection only, with unchanged catalog defaults",()=>{
 const calc=createCatalogCalculator([r.point]),predictions=[];
 for(let day=2;day<=31;day++){
  const date=new Date(Date.UTC(2024,11,day)).toISOString().slice(0,10);
  const input={method:"qatar",date};
  const base=calc(r.point.id,{...input,catalogProfile:"standard"});
  assert.deepEqual(calc(r.point.id,input),base);
  const fixed=calc(r.point.id,{...input,regionalProfile:"doha-evening"});
  const clock=e=>r.keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180);
  const trial=clock(base);
  trial[4]=Math.ceil(new SolarTime(new Date(date),r.point).sunset*60)+180+2;
  trial[5]=trial[4]+90;
  predictions.push([date,clock(base),clock(fixed),trial]);
 }
 assert.equal(createHash("sha256").update(JSON.stringify(predictions)).digest("hex"),r.engine);
});
