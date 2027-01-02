import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync as read} from "node:fs";
import {predict,modes,day} from "../research/mwl115-model.mjs";
import report from "../site/calendar/review/mwl115.json" with {type:"json"};
const regions=Object.assign({},...["mwl51","belgium51","france51","mwl114"].map(f=>JSON.parse(read(new URL("../site/calendar/review/"+f+".json",import.meta.url))).regions));
test("Six MWL transition replays retain 123 cities and all observed twilight clocks",()=>{
 assert.deepEqual(modes,report.modes);
 assert.equal(Object.values(regions).flatMap(r=>r.cities).length,123);
 for(const [code,region] of Object.entries(regions))for(const [j,k] of [0,5].entries()){
  const original=report.groups[code].original[j];
  assert.deepEqual(original.hits,region.total[k].trial);
  assert.deepEqual(original.standardLoss,region.total[k].lost);
 }
 for(const m of modes)for(const [j,r] of report.total[m].entries()){
  assert.equal(r.n,j?44823:44833);
  for(let t=0;t<4;t++){
   for(const k of ["hits","gains","losses","standardLoss"])
    assert.equal(r[k][t],Object.values(report.groups).reduce((a,b)=>a+b[m][j][k][t],0));
   assert.equal(r.hits[t],report.total.original[j].hits[t]+r.gains[t]-r.losses[t]);
  }
 }
 assert.equal(report.previousLosses.length,66);
 assert.deepEqual(report.total.roundGap.map(t=>[t.gains[3],t.losses[3]]),[[138,280],[155,269]]);
});
test("Aalborg, Dublin and Zaanstad boundary dates distinguish clock and interval rounding",()=>{
 const cities=Object.values(regions).flatMap(r=>r.cities);
 for(const {id,name,dates,printed} of report.focus){
  const p=cities.find(r=>r.id===id);
  const variants=predict(p,p.code);
  for(const [m,v] of Object.entries(variants)){
   const boundary=name==="Aalborg"?v.bounds[1][0]:v.bounds[0][1]+1;
   assert.equal(day(boundary),dates[modes.indexOf(m)]);
  }
  assert.notEqual(dates[0],printed);
  assert.equal(dates[4]===printed,name!=="Dublin");
 }
 const losses=report.previousLosses.filter(s=>["DK","IE","NL"].includes(s.code));
 assert.deepEqual(losses.map(r=>r.errors[4]),[0,0,15,-1]);
 assert.deepEqual(losses.map(r=>r.errors[2]),[-1,-1,15,15]);
});
