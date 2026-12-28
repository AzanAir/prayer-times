import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {calculateMoroccoCatalogTrial as trial,calculatePrayerEvents} from "../dist/index.js";
import {moroccoCatalog} from "../dist/morocco-catalog.js";
const read=p=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+p+".json",import.meta.url)));
const sites=read("morocco-catalog");
const point=id=>({id,latitude:moroccoCatalog[id][0],longitude:moroccoCatalog[id][1],timezone:"Africa/Casablanca",countryCode:"MA"});
test("Habous catalog replay covers every original date and retains exact matches",()=>{
 assert.equal(sites.length,15);
 assert.deepEqual(sites.map(r=>r.id).sort(),Object.keys(moroccoCatalog).sort());
 const baseline=read("tolerance").methods.morocco;
 const first=read("morocco-first-40");
 for(const [i,row] of baseline.entries()){
  const sum=k=>[0,1,2,3].map(n=>sites.reduce((v,r)=>v+r[k][i].counts[n],0));
  assert.deepEqual(sum("baseline"),row.slice(1));
  assert.deepEqual(sum("events"),i===1?[1117,1369,1373,1378]:i===4?[933,1378,1380,1380]:row.slice(1));
  for(const r of sites){
   assert.equal(r.days,92);
   assert.deepEqual(r.events[i].loss,[0,0,0,0]);
   if(i===1||i===4){
    const week=first.find(v=>v.id===r.id).events[i===1?0:1];
    for(const n of [1,2,3])assert.equal(r.events[i].counts[n],85+week.counts[n]);
   }
  }
 }
 for(const r of [...first,...read("morocco-first-4")])
  for(const event of r.events)assert.deepEqual(event.loss,[0,0,0,0]);
});
test("Browser and package use the original point and only earlier Moroccan fits",()=>{
 const browser=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 for(const {id} of sites){
  const location=point(id);
  for(let n=1;n<=92;n++){
   const date=new Date(Date.UTC(2026,9,n)).toISOString().slice(0,10);
   const v=trial({date,location});
   assert.equal(JSON.stringify(v),JSON.stringify(browser.calculateMoroccoCatalogTrial({date,location})));
   const raw=calculatePrayerEvents({...location,date,method:"morocco"});
   for(const k of Object.keys(raw))
    if(n===1||!["sunrise","maghrib"].includes(k))assert.deepEqual(v[k],raw[k]);
  }
 }
});
test("Reject unreviewed dates, Salé, moved points and mismatched catalog fields",()=>{
 const location=point("9QC9C");
 for(const date of ["2026-09-30","2027-01-01","2026-11-31",undefined])
  assert.throws(()=>trial({date,location}),RangeError);
 for(const change of [{id:"BKZ2V"},{id:"__proto__"},{latitude:0},{longitude:0},{timezone:"UTC"},{countryCode:"FR"}])
  assert.throws(()=>trial({date:"2026-10-07",location:{...location,...change}}),RangeError);
});
