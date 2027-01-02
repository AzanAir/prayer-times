import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL("../"+name+".json",import.meta.url)));
const r=read("site/calendar/review/morocco57");
test("Habous January uses nine dates and a disjoint set of 25 city points",()=>{
 assert.equal(r.hashes["2027-01.js"],read("site/calendar/review/morocco48").hashes["jan27.js"]);
 assert.deepEqual([r.start,r.end,r.dates],["2026-10-01","2027-01-09",101]);
 const catalog=read("research/calculator-cities").filter(p=>p.countryCode==="MA");
 assert.equal(r.sites.length,25);
 assert.equal(new Set(r.sites.map(s=>s.geonames)).size,25);
 for(const site of r.sites){
  assert.ok(catalog.every(p=>p.city.split(" ·")[0]!==site.name));
  assert.ok(catalog.every(p=>p.latitude!==site.latitude||p.longitude!==site.longitude));
  assert.deepEqual([site.autumn.days,site.january.days],[92,9]);
  assert.ok(Number.isFinite(site.elevation)&&site.elevation>=0);
 }
});
test("SRTM transfer preserves each prior match without pooling date ranges",()=>{
 assert.deepEqual(r.autumn.base,[47,615,1245,1452]);
 assert.deepEqual(r.autumn.trial,[677,1818,2278,2300]);
 assert.deepEqual(r.january.base,[1,50,122,136]);
 assert.deepEqual(r.january.trial,[57,174,223,225]);
 for(const scope of ["autumn","january"]){
  const summary=r[scope];
  for(const key of ["base","trial","lost","gained"]){
   for(let t=0;t<=3;t++)
    assert.equal(r.sites.reduce((n,s)=>n+s[scope][key][t],0),summary[key][t]);
  }
  for(const site of r.sites){
   const b=site[scope];
   assert.deepEqual(b.lost,[0,0,0,0]);
   assert.deepEqual(b.trial.map((n,i)=>n-b.base[i]),b.gained);
   assert.equal(b.trial[3],b.days);
   assert.ok(b.maxError<=3);
  }
 }
});
