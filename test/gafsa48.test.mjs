import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents,createCatalogCalculator} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";

const point={id:"26TG9",latitude:34.425,longitude:8.78417,timezone:"Africa/Tunis",countryCode:"TN"};
const calc=createCatalogCalculator([point]);
const options={method:"tunisia",date:"2026-03-20"};
test("Gafsa requires the whole record, reviewed dates and no explicit regional choice",()=>{
 for(const patch of [{date:"2024-12-31"},{date:"2028-01-01"},{method:"mwl"},{regionalProfile:"tunisia-solar"},{regionalProfile:"tunisia-2"},{catalogProfile:"standard"}]){
  const opts={...options,...patch};
  assert.deepEqual(calc(point.id,opts),calculatePrayerEvents({...point,...opts}));
 }
 for(const patch of [{id:"OTHER"},{latitude:34.42499},{longitude:8.78418},{timezone:"UTC"},{countryCode:"DZ"}]){
  const row={...point,...patch};
  assert.deepEqual(createCatalogCalculator([row])(row.id,options),calculatePrayerEvents({...row,...options}));
 }
 assert.deepEqual(calc(point,options),calculatePrayerEvents({...point,...options}));
 assert.deepEqual(calc(point.id,{...options,method:"TUNISIA"}),calc(point.id,options));
});
test("Gafsa horizon for every day of 2025–27 retains midday and Asr, including Hanafi",()=>{
 const dip=Math.acos(6371000/(6371000+314))*180/Math.PI;
 for(let i=0;i<1095;i++){
  const ms=Date.UTC(2025,0,1+i);
  const date=new Date(ms).toISOString().slice(0,10);
  const opts={...options,date,madhab:i%2?"hanafi":"standard"};
  const a=calc(point.id,opts),b=calculatePrayerEvents({...point,...opts});
  const sun=new SolarTime(new Date(ms),point);
  for(const key of ["dhuhr","asr"])assert.deepEqual(a[key],b[key]);
  for(const key of ["fajr","sunrise","maghrib","isha"]){
   const angle=key==="fajr"||key==="isha"?18:50/60;
   const h=sun.hourAngle(-angle-dip,key==="maghrib"||key==="isha");
   assert.equal(a[key].utcMinute,ms/60000+Math.round(h*60)+(key==="maghrib"?2:0));
   assert.equal(a[key].estimated,true);
  }
  assert.equal(a.imsak.utcMinute,a.fajr.utcMinute-10);
  let prev=-Infinity;
  for(const e of Object.values(a)){
   assert.equal(e.dayOffset,0);
   assert.equal(Date.parse(date+"T"+e.time+":00+01:00")/60000,e.utcMinute);
   assert.ok(e.utcMinute>prev);
   prev=e.utcMinute;
  }
 }
});
test("32 INM days, two coordinate sets, six events and no loss at any threshold",()=>{
 const {studies}=JSON.parse(readFileSync(new URL("../site/calendar/review/gafsa48.json",import.meta.url)));
 const days=Object.values(studies).flatMap(g=>g.dates);
 assert.equal(days.length,32);
 assert.equal(new Set(days).size,32);
 assert.deepEqual(studies.monthly.dates,Array.from({length:12},(_,i)=>"2027-"+String(i+1).padStart(2,"0")+"-15"));
 for(const group of Object.values(studies)){
  assert.deepEqual(Object.keys(group.sites),["INM","26TG9"]);
  for(const rows of Object.values(group.sites)){
   assert.equal(rows.length,6);
   for(const r of rows){
    assert.equal(r.n,group.dates.length);
    assert.deepEqual(r.trial.slice(1),[r.n,r.n,r.n]);
    assert.deepEqual(r.loss,[0,0,0,0]);
    assert.deepEqual(r.gain,r.trial.map((n,i)=>n-r.base[i]));
   }
  }
 }
});
