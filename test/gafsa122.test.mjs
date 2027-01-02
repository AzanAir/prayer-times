import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createCatalogCalculator} from "../dist/index.js";
import {gafsaInterior} from "../dist/gafsa-grid.js";
const calc=createCatalogCalculator([]);
const station={countryCode:"TN",timezone:"Africa/Tunis",latitude:34.421,longitude:8.787};
const opts={method:"tunisia",date:"2026-06-21"};
const local={...opts,catalogProfile:"local"};
test("Gafsa GPS requires a local request inside the supported area and years",()=>{
 const a=calc(station,opts),b=calc(station,local);
 assert.deepEqual(a,calc(station,{...opts,catalogProfile:"standard"}));
 for(const k of ["dhuhr","asr"])assert.deepEqual(a[k],b[k]);
 for(const k of ["fajr","sunrise","maghrib","isha"])assert.notEqual(a[k].utcMinute,b[k].utcMinute);
 for(const p of [{countryCode:"DZ"},{countryCode:undefined},{timezone:"UTC"},{latitude:34.41999},{longitude:8.8}]){
  const q={...station,...p};
  assert.deepEqual(calc(q,local),calc(q,opts));
 }
 for(const date of ["2024-12-31","2028-01-01"])assert.deepEqual(calc(station,{...local,date}),calc(station,{...opts,date}));
});
test("Gafsa spatial repeats have no added calendar dates or larger errors",()=>{
 const read=k=>JSON.parse(readFileSync(new URL("../site/calendar/review/gafsa122"+k+".json",import.meta.url)));
 const cells=gafsaInterior.reduce((n,[,l,r])=>n+r-l+1,0);
 assert.equal(cells,855);
 for(const [i,r] of read("").results.entries())for(const [j,e] of r.events.entries()){
  assert.equal(e.total,(i?cells:1)*(j<6?32:60));
  assert.equal(e.local[1],e.total);
  assert.equal(e.worse,0);
 }
 const sweep=read("-sweep");
 assert.deepEqual(sweep.changedGPS,["26TG9"]);
 assert.equal(sweep.locations,8490);
 for(const counts of sweep.counts)assert.equal(counts[1],86*1095);
});
