import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createCatalogCalculator} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";

const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const r=read("doha65"),prior=read("qatar50");
test("Doha summer control is separate from winter and the 708-day baseline",()=>{
 const winter=read("doha61");
 assert.equal(prior.combinedDays,708);
 assert.deepEqual(r.point,prior.point);
 assert.deepEqual(r.keys,prior.keys);
 assert.ok(r.end<winter.start);
 assert.deepEqual([r.start,r.end,r.total.days],["2022-07-30","2022-08-27",29]);
 assert.equal(r.digest,"3dcc2c7d431d7bd63611b64783f21d8dc787392006fa3aa8dd0bc090b35fea62");
 assert.ok(r.total.lost.flat().every(v=>v===0));
 assert.ok(r.total.worse.every(v=>v===0));
 assert.deepEqual(r.vsFixed,{gain:17,loss:0});
 for(const name of ["standard","fixed","upward"]){
  assert.deepEqual(r.total[name].slice(0,4),[0,28,25,23].map(n=>[n,29,29,29]));
 }
 for(const i of [4,5]){
  assert.deepEqual(r.total.standard[i],[0,0,24,29]);
  assert.deepEqual(r.total.fixed[i],[5,29,29,29]);
  assert.deepEqual(r.total.upward[i],[22,29,29,29]);
 }
});
test("Doha July–August 2022 is a research projection only, with unchanged catalog defaults",()=>{
 const calc=createCatalogCalculator([r.point]),predictions=[];
 for(let day=30;day<=58;day++){
  const date=new Date(Date.UTC(2022,6,day)).toISOString().slice(0,10);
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
