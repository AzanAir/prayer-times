import test from "node:test";
import assert from "node:assert/strict";
import {suggestJakimIshaZone as zone} from "../dist/index.js";
import report from "../site/calendar/review/kelantan97.json" with {type:"json"};
test("Kelantan gazetteer retains the 12 abstentions and 42 external controls",()=>{
 assert.equal(report.outside,42);
 assert.equal(report.wrong,0);
 assert.deepEqual(report.groups.map(g=>[g.total,g.skipped.length,g.edges.length]),[[86,10,2],[81,2,0]]);
 for(const r of report.groups){
  assert.equal(r.worse+r.lostExact,0);
  assert.equal(r.days,365);
  assert.equal(r.station[1],365);
  assert.equal(r.before[3].passing,0);
  for(const t of [1,2,3])assert.equal(r.after[t].passing,r.total-r.skipped.length);
  for(const id of r.edges)assert.ok(r.skipped.includes(id));
 }
});
test("Named mosque controls and margins remain separate from station codes",()=>{
 for(const [lat,lon,expected] of [
  [5.6943611,101.84625,"KTN02"],[6.04275,102.2034722,"KTN01"],
  [6.0375278,102.1870278,"KTN01"],[6.0305556,102.2403056,"KTN01"],
  [6.0344722,102.1740833,"KTN01"],[6.0186667,102.1759722,"KTN01"],
  [6.0431667,102.1994444,undefined],[6.0399167,102.1504167,"KTN01"],
  [4.5967222,101.4331944,undefined]]){
  const o={latitude:lat,longitude:lon,date:"2026-03-03",method:"jakim",timezone:"Asia/Kuala_Lumpur",countryCode:"MY"};
  assert.equal(zone(o),expected);
  assert.equal(zone({...o,jakimIshaZone:"KTN02"}),undefined);
 }
});
