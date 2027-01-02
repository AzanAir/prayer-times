// Confirm actual routing, without network or private clock data.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createCatalogCalculator,calculatePrayerEvents} from "../dist/index.js";
const locations=JSON.parse(readFileSync("../location-catalog/locations.json"));
const calc=createCatalogCalculator(locations);
const local=locations.filter(p=>p.countryCode==="MY");
assert.equal(locations.length,8490);
assert.equal(local.length,31);
const rows=[];
for(let year=2018;year<=2027;year++){
 const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
 const row={year,days,checks:0,changed:{},minNight:1440};
 for(let i=0;i<days;i++){
  const ms=Date.UTC(year,0,i+1);
  const date=new Date(ms).toISOString().slice(0,10);
  const o={method:"jakim",date};
  for(const p of local){
   const a=calc(p.id,o),b=calc(p.id,{...o,catalogProfile:"standard"});
   row.checks++;
   if(a.isha.utcMinute!==b.isha.utcMinute)row.changed[p.id]=(row.changed[p.id]??0)+1;
   if(p.id!=="PLL9H"){assert.deepEqual(a,b);continue;}
   assert.deepEqual({...a,isha:b.isha},b);
   assert.deepEqual(a,calc(p.id,{...o,jakimIshaZone:"KTN01"}));
   assert.deepEqual(b,calc(p,o));
   const next=calc(p.id,{...o,date:new Date(ms+86400000).toISOString().slice(0,10)});
   assert.ok(next.fajr.utcMinute>a.isha.utcMinute);
   row.minNight=Math.min(row.minNight,next.fajr.utcMinute-a.isha.utcMinute);
   const manual={...o,jakimRegion:"kelantan",madhab:"hanafi"};
   assert.deepEqual(calc(p.id,manual),calculatePrayerEvents({...p,...manual}));
  }
 }
 assert.deepEqual(row.changed,{PLL9H:days});
 rows.push(row);
}
const all=[];
for(const date of ["2018-01-01","2019-06-21","2020-02-29","2021-04-18"]){
 const changed=[];
 for(const p of locations){
  const o={date,method:"jakim"};
  const a=calc(p.id,o),b=calc(p.id,{...o,catalogProfile:"standard"});
  if(a.isha.utcMinute!==b.isha.utcMinute){assert.deepEqual({...a,isha:b.isha},b);changed.push(p.id);}
  else assert.deepEqual(a,b);
 }
 assert.deepEqual(changed,["PLL9H"]);
 all.push({date,checks:locations.length,changed});
}
writeFileSync("site/calendar/review/route66.json",JSON.stringify({rows,all},null,2)+"\n");
