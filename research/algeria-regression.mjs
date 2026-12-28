// Confirm which defaults change relative to the build before the research.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const {calculatePrayerEvents:before}=await import(pathToFileURL(resolve(process.argv[2])).href);
const rows=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
assert.equal(new Set(rows.map(p=>p.id)).size,8490);
const dates=["2026-03-20","2026-06-21","2026-09-22","2026-12-21","2028-02-29"];
const result={catalog:0,changed:0,annual:0,sites:[]};
function check(p,date,local,madhab){
 const opts={...p,date,method:"algeria",madhab};
 const a=before(opts),b=calc(opts);
 for(const k of Object.keys(a)){
  if(k!=="maghrib"||!local)assert.deepEqual(a[k],b[k]);
  else {
   assert.equal(b[k].utcMinute-a[k].utcMinute,3);
   assert.equal(b[k].dayOffset,a[k].dayOffset);
   assert.equal(b[k].estimated,a[k].estimated);
   assert(b[k].utcMinute>b.asr.utcMinute&&b[k].utcMinute<b.isha.utcMinute);
  }
 }
 if(local)assert.deepEqual(a,calc({...opts,regionalProfile:"algeria-sunset"}));
}
for(const p of rows){
 const local=p.countryCode==="DZ";
 assert.equal(local,p.timezone==="Africa/Algiers");
 for(const date of dates){
  check(p,date,local,"standard");
  result.catalog++;result.changed+=+local;
 }
 if(!local)continue;
 result.sites.push(p.id);
 for(let ms=Date.UTC(2025,0,1);ms<Date.UTC(2029,0,1);ms+=86400000){
  const date=new Date(ms).toISOString().slice(0,10);
  for(const madhab of ["standard","hanafi"]){
   check(p,date,local,madhab);
   result.annual++;
  }
 }
}
assert.equal(result.sites.length,18);
assert.equal(result.annual,18*1461*2);
console.log(result);
writeFileSync(new URL("../site/calendar/review/algeria-regression.json",import.meta.url),JSON.stringify(result,null,2)+"\n");
