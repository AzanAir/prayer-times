import {readFileSync} from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {createCatalogCalculator,calculatePrayerEvents,calculateJakimCatalogTrial,calculateJakim2027CatalogTrial} from "../dist/index.js";
const qa={id:"NPZJS",latitude:25.251557,longitude:51.564826,timezone:"Asia/Qatar",countryCode:"QA"};
const my={id:"PLL9H",latitude:6.04861,longitude:102.273206,timezone:"Asia/Kuala_Lumpur",countryCode:"MY"};
for(const point of [qa,my]){
 const doha=point===qa, method=doha?"qatar":"jakim";
 const calculate=createCatalogCalculator([point]);
 const date="2026-03-01";
 const options={date,method};
 test(point.id+" requires a verified ID, position, timezone and country and keeps manual choices",()=>{
  const base=calculatePrayerEvents({...point,...options});
  assert.deepEqual(calculate(point,options),base);
  assert.deepEqual(calculate(point.id,{...options,catalogProfile:"standard"}),base);
  assert.throws(()=>calculate(point.id,{...options,catalogProfile:"other"}),RangeError);
  const manual=doha?{regionalProfile:"doha"}:{jakimRegion:"kelantan"};
  assert.deepEqual(calculate(point.id,{...options,...manual}),calculatePrayerEvents({...point,...options,...manual}));
  assert.deepEqual(calculate(point.id,options),calculate(point.id,{...options,method:method.toUpperCase(),catalogProfile:"local"}));
  for(const patch of [{id:"FAKE1"},{latitude:point.latitude+.000001},{longitude:point.longitude+.000001},{countryCode:"GB"},{timezone:"UTC"}]){
   const changed={...point,...patch};
   assert.deepEqual(createCatalogCalculator([changed])(changed.id,options),calculatePrayerEvents({...changed,...options}));
  }
  assert.throws(()=>calculate(point.id,{...options,date:"2026-02-29"}),RangeError);
  for(const other of ["mwl","isna",doha?"jakim":"qatar"])
   assert.deepEqual(calculate(point.id,{date,method:other}),calculatePrayerEvents({...point,date,method:other}));
 });
 test(point.id+" reviewed year boundaries and Asr conventions",()=>{
  const [first,last]=doha?[2025,2026]:[2018,2027];
  for(const year of [first-1,first,...(doha?[]:[2021,2022]),last,last+1])for(const md of ["01-01","12-31"])for(const madhab of ["hanafi","standard"]){
   const date=year+"-"+md;
   const o={date,method,madhab};
   const base=calculatePrayerEvents({...o,...point});
   if(doha&&year>=first&&year<=last){
    const events=calculate(point.id,o);
    assert.deepEqual({...events,maghrib:base.maghrib,isha:base.isha},base);
    assert.ok([2,3].includes(events.maghrib.utcMinute-base.maghrib.utcMinute));
    assert.equal(events.isha.utcMinute-events.maghrib.utcMinute,90);
    assert.ok(events.isha.estimated&&events.maghrib.estimated);
    continue;
   }
   const expected=year<first||year>last?base:year<2022?
    {...base,isha:calculatePrayerEvents({...o,...point,latitude:6+1/60,longitude:101+59/60,jakimRegion:"kelantan"}).isha}:
    {...base,isha:(year===2027?calculateJakim2027CatalogTrial:calculateJakimCatalogTrial)({date,location:point}).events.isha};
   assert.deepEqual(calculate(point.id,o),expected);
  }
 });
}

test("Catalog regression totals isolate local changes from the three existing southern gaps",()=>{
 const r=JSON.parse(readFileSync(new URL("../site/calendar/review/catalog-regression47.json",import.meta.url)));
 assert.equal(r.locations,8490);
 assert.equal(Object.keys(r.methods).length,22);
 const gafsa=n=>Object.fromEntries(["imsak","fajr","sunrise","maghrib","isha"].map(k=>["26TG9."+k,n]));
 for(const [name,stats] of Object.entries(r.methods)){
  assert.equal(stats.checked,42450);
  assert.equal(stats.unavailable,name==="diyanet-experimental"?3:0);
  assert.deepEqual(stats.changed,name==="qatar"?{"NPZJS.maghrib":4,"NPZJS.isha":4}:name==="jakim"?{"PLL9H.isha":4}:name==="tunisia"?gafsa(4):{});
 }
 assert.deepEqual(r.annual.tunisia,{checked:2920,unavailable:0,changed:gafsa(365)});
 assert.deepEqual(r.annual.qatar,{checked:1095,unavailable:0,changed:{"NPZJS.maghrib":365,"NPZJS.isha":365}});
 assert.deepEqual(r.annual.jakim,{checked:11315,unavailable:0,changed:{"PLL9H.isha":365}});
});
