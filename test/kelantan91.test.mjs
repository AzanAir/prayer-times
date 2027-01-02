import test from "node:test";
import assert from "node:assert/strict";
import {suggestJakimIshaZone as suggest,calculatePrayerEvents as calc} from "../dist/index.js";
import {interiors} from "../dist/kelantan-grid.js";
import report from "../site/calendar/review/kelantan91.json" with {type:"json"};
import {calculator} from "./calculator-helper.mjs";
const point={method:"jakim",latitude:6.1254,longitude:102.2381,timezone:"Asia/Kuala_Lumpur",date:"2026-06-15"};
const jeli={...point,latitude:5.7025,longitude:101.8432};
test("Kelantan suggestions cover only reviewed interiors and never select a rule",()=>{
 const counts=[0,0],seen=new Set();
 for(const [y,left,right,n] of interiors)for(let x=left;x<=right;x++){
  const key=x+"/"+y;
  assert.ok(!seen.has(key));seen.add(key);counts[n-1]++;
  assert.equal(suggest({...point,latitude:(y+.5)/400,longitude:(x+.5)/400}),"KTN0"+n);
 }
 assert.deepEqual(counts,[4674,15656]);
 assert.equal(suggest(point),"KTN01");
 assert.equal(suggest(jeli),"KTN02");
 for(const bad of [{timezone:"Asia/Kuching"},{countryCode:"TH"},{latitude:NaN},{longitude:Infinity},{date:"2028-01-01"},{method:"mwl"},{jakimRegion:"kelantan"},{jakimIshaZone:"KTN02"},{latitude:4.95,longitude:101.5},{latitude:6.1254,longitude:102.224}]){
  assert.equal(suggest({...point,...bad}),undefined);
 }
 assert.equal(suggest({...jeli,date:"2021-03-18"}),undefined);
 assert.throws(()=>suggest({...jeli,date:"2026-02-29"}),RangeError);
 for(const p of [point,jeli])for(const madhab of ["hanafi","standard"]){
  const before=calc({...p,madhab});
  const after=calc({...p,madhab,countryCode:"MY",jakimIshaZone:suggest(p)});
  assert.deepEqual({...before,isha:after.isha},after);
  assert.notEqual(before.isha.time,after.isha.time);
  assert.deepEqual(calc({...p,madhab}),before);
 }
});
test("Kelantan suggestions stay separate from the fixed point benchmark",()=>{
 assert.deepEqual(report.ids,["PLL9H"]);
 assert.deepEqual(report.rows.map(r=>r.base[3]),[527,522,515,516,4177,524]);
 for(const r of report.rows){
  assert.equal(r.worse,0);
  assert.equal(r.selected[3],r.days);
  assert.equal(r.suggested,r.year===2024?732:730);
  assert.equal(r.hashes.length,r.year===2026?12:2);
 }
 for(const zone of ["KTN01","KTN02"])for(const lang of [false,true]){
  const {get}=calculator("?kelantanIsha="+zone+"&suggest=1&date=2026-06-15",lang);
  assert.equal(get("answer").hidden,false);
  assert.ok(get("warning").textContent.includes(zone));
  assert.doesNotMatch(get("source").textContent,/jakimIshaZone/);
  assert.equal(get("method").value,"jakim");
 }
});
