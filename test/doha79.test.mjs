import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateDohaTimetableTrial as trial,createCatalogCalculator} from "../dist/index.js";
import report from "../site/calendar/review/doha79.json" with {type:"json"};
import {calculator} from "./calculator-helper.mjs";
const {point,keys,groups}=report;
const byId=createCatalogCalculator([point]);
test("Doha printed calendar trial preserves both Asr choices and all other catalog events",()=>{
 const engine=[];
 for(let i=0;i<708;i++){
  const date=new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10);
  const values=e=>keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180);
  for(const madhab of ["standard","hanafi"]){
   const b=byId(point.id,{date,method:"qatar",madhab}),e=trial({date,madhab});
   assert.deepEqual({...e,dhuhr:b.dhuhr},b);
   assert.equal(e.dhuhr.utcMinute-b.dhuhr.utcMinute,+(date>="2025-06-26"));
   assert.equal(e.dhuhr.estimated,date>="2025-06-26");
   assert.equal(e.isha.utcMinute-e.maghrib.utcMinute,90);
   if(madhab==="standard")engine.push([date,values(b),values(e)]);
  }
 }
 assert.equal(createHash("sha256").update(JSON.stringify(engine)).digest("hex"),report.digest);
 for(const date of ["2024-12-31","2026-12-10","2027-01-01","2026-02-29"])assert.throws(()=>trial({date}),RangeError);
 assert.throws(()=>trial({date:"2025-06-26",madhab:"other"}),RangeError);
});
test("Doha noon gains do not change the three-minute score",()=>{
 assert.deepEqual(groups.map(g=>g.n),[176,355,177]);
 assert.deepEqual(groups.map(g=>g.events[2].base[1]),[176,310,156]);
 assert.deepEqual(groups.map(g=>g.events[2].trial[0]),[150,310,156]);
 for(const g of groups){
  assert.equal(g.events[2].trial[1],g.n);
  for(const e of g.events){
   assert.deepEqual(e.lost,[0,0,0,0]);
   assert.equal(e.worse,0);
   assert.equal(e.trial[3],g.n);
   if(e.key!=="dhuhr")assert.deepEqual(e.trial,e.base);
  }
 }
});
test("Doha calculator shows the chosen day, empirical scope and date boundaries",()=>{
 for(const lang of [false,true]){
  const {get}=calculator("?dohaTrial=1&date=2025-06-26",lang);
  assert.equal(get("method").value,"qatar-qch");
  assert.equal(get("answer").hidden,false);
  assert.match(get("source").textContent,/calculateDohaTimetableTrial/);
  assert.match(get("caption").textContent,/NPZJS.*Asia\/Qatar/);
  assert.match(get("times").innerHTML,/11:38/);
  assert.equal(get("city").disabled,true);
  get("date").value="2026-12-10";
  get("settings").oninput({target:{id:"date",tagName:"INPUT"}});
  get("settings").onsubmit({preventDefault(){}});
  assert.match(get("error").textContent,/2026/);
 }
});
