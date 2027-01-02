import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import * as old from "../test-data/private/swarm/amman124/before/index.js";
import * as now from "../dist/index.js";
const locations=JSON.parse(readFileSync("../location-catalog/locations.json"));
assert.equal(locations.length,8490);
const before=old.createCatalogCalculator(locations),after=now.createCatalogCalculator(locations);
const dates=["2027-03-20","2027-06-21","2027-09-23","2027-12-21"];
for(const date of dates)for(const p of locations){
 const q={method:"jordan",date};
 assert.deepEqual(after(p.id,q),before(p.id,q));
}
for(const madhab of ["standard","hanafi"])for(let i=0;i<1095;i++){
 const date=new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10);
 const q={date,madhab},r={...q,mode:"sunrise-only"};
 assert.deepEqual(old.calculateAmmanTimetableTrial(q),now.calculateAmmanTimetableTrial(q));
 if(i<730)assert.deepEqual(old.calculateAmmanTimetableTrial(r),now.calculateAmmanTimetableTrial(r));
 else assert.throws(()=>old.calculateAmmanTimetableTrial(r),/requires/);
}
writeFileSync("site/calendar/review/amman124-sweep.json",JSON.stringify({locations:locations.length,dates,madhabs:2,preservedTwoPoint:1095,preservedRise:730,newRise:365})+"\n");
