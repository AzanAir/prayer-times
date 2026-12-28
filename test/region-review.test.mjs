import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {methods,calculatePrayerEvents,explainPrayerEvents,calculateCheckedOvernightEvents} from "../dist/index.js";
import {stats} from "../research/calendar-tables.mjs";
const read=file=>readFileSync(new URL("../site/"+file,import.meta.url),"utf8");
const review=s=>JSON.parse(read("calendar/review/"+s+".json"));
const sg={latitude:1.28967,longitude:103.85007,timezone:"Asia/Singapore",method:"singapore",date:"2026-01-01"};
const upward={...sg,singaporeProfile:"upward"};
const names=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const clocks=e=>names.map(k=>e[k].time);
test("Singapore upward is explicit and agrees across calculation, trace, overnight and browser",()=>{
 assert.deepEqual(clocks(calculatePrayerEvents(sg)),["05:43","07:06","13:08","16:33","19:10","20:24"]);
 assert.deepEqual(clocks(calculatePrayerEvents(upward)),["05:43","07:07","13:10","16:34","19:10","20:25"]);
 for(const o of [{...upward,method:"mwl"},{...sg,singaporeProfile:"nearest"}])
  assert.throws(()=>calculatePrayerEvents(o),/Invalid Singapore/);
 const browser=runInNewContext(read("engine.js")+"\nAzanAir");
 for(let i=0;i<1095;i++){
  const date=new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10);
  const o={...upward,date}, {events,details}=explainPrayerEvents(o);
  assert.deepEqual(events,calculatePrayerEvents(o));
  assert.deepEqual(events,calculateCheckedOvernightEvents(o,false).events);
  assert.deepEqual(clocks(browser.calculatePrayerEvents(o)),clocks(events));
  for(const k of names){
   assert.equal(details[k].adjustmentMinutes,k==="dhuhr"?1:0);
   assert.ok(details[k].roundingMs>=0&&details[k].roundingMs<60000);
  }
 }
 const data=JSON.parse(read("calendar/singapore.json"));
 assert.deepEqual(stats(data.upward).slice(0,3),[6570,4659,6542]);
 assert.match(read("calendar/singapore-upward.csv"),/Total,6570,4659,6542/);
 for(const year of [2025,2026,2027])assert.equal(review("trials").singapore.upward[year].lost,0);
});
test("Regional evidence separates default, software, incomplete and out-of-scope samples",()=>{
 const stress=review("stress"),software=review("implementation");
 const csv=read("calendar/review/regions.csv").trim().split("\n");
 assert.equal(csv.length,23);
 assert.equal(Object.keys(software).length,21);
 for(const s of ["diyanet",...methods]){
  const fields=csv.find(line=>line.startsWith(s+",")).split(",");
  const {high,catalog,example}=stress[s];
  assert.deepEqual([catalog.checked,high.checked,example.checked],[42450,210970,365]);
  assert.equal(high.lost+catalog.lost+example.lost,0);
  assert.deepEqual([high.changed,catalog.changed,example.changed],s==="algeria"?[0,90,365]:s==="tunisia"?[0,40,365]:[0,0,0]);
  assert.equal(high.failures+catalog.failures+example.failures,s==="diyanet"?3:0);
  if(["moonsighting","gulf"].includes(s))assert.ok(fields.slice(2).every(v=>v===""));
  if(s==="moonsighting")continue;
  assert.equal(stats(software[s].hist)[0],2190);
  const c=review(s).sample;
  assert.equal(c.needed,Math.ceil(99*c.compared/100));
  assert.equal(c.ceiling,c.compared-c.disjoint);
  assert.equal(c.compared,c.modelled+c.estimated+c.unavailable);
  if(s!=="gulf")assert.deepEqual(fields.slice(2).map(Number),[c.within,c.compared,c.needed,c.completeWithin,c.complete]);
  if(s!=="diyanet")assert.deepEqual(stats(JSON.parse(read("calendar/"+s+".json")).hist).slice(0,3),[c.compared,c.exact,c.within]);
 }
 assert.equal(software["umm-al-qura"].withCalendarFlag,365);
 assert.equal(review("diyanet").TR.compared+review("diyanet").DE.compared,107310);
});
test("Offset limits retain successful clocks and shadow comparisons cover divergent Asr times",()=>{
 const shadow=review("shadow"),limits=review("offsets"),software=review("implementation");
 for(const [s,l] of Object.entries(limits)){
  const c=review(s).sample;
  assert.ok(c.within<=l.best&&l.best<=c.compared);
  assert.equal(l.events.reduce((sum,e)=>sum+(e?.previous??0),0),c.within);
  if(s==="diyanet")continue;
  const [n,,within]=stats([software[s].hist[3]]);
  assert.equal(shadow[s]?.compared??0,n-within);
  assert.equal(shadow[s]?.local??0,n-within);
 }
 assert.equal(limits.portugal.best,2137);
 assert.equal(limits.russia.best,161);
 assert.equal(limits.qatar.best,540);
});
