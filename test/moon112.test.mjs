import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,createCatalogCalculator} from "../dist/index.js";
import tables from "../site/calendar/review/moon112.json" with {type:"json"};
const points=tables.filter(r=>!r.option);
const calc=createCatalogCalculator(points);
const method="moonsighting";
test("Accra, Quito and Manila preserve both Asr columns and the requested twilight",()=>{
 assert.deepEqual(tables.map(r=>[r.id,r.option]),["DRCYF","LUCDZ","VBB49"].flatMap(id=>[[id,0],[id,2]]));
 for(const r of tables){
  const saved=[];
  assert.equal(new URL(r.url).searchParams.get("method"),String(r.option));
  for(let i=0;i<r.days;i++){
   const date=new Date(Date.UTC(r.year,0,i+1)).toISOString().slice(0,10);
   const a=calc(r.id,{method,date,moonsightingProfile:r.option?"method-2":undefined});
   const h=calc(r.id,{method,date,madhab:"hanafi",moonsightingProfile:r.option?"red-hanafi":undefined});
   assert.deepEqual({...a,asr:h.asr},h);
   saved.push([date,...[a.fajr,a.sunrise,a.dhuhr,a.asr,h.asr,a.maghrib,a.isha].map(t=>t.utcMinute)]);
  }
  assert.equal(createHash("sha256").update(JSON.stringify(saved)).digest("hex"),r.prediction);
  assert.deepEqual(r.differences,Array(4).fill(r.option?r.days:0));
  assert.equal(r.worse.reduce((a,b)=>a+b),0);
  assert.ok(r.matched.every(c=>c[1]===r.days));
  if(!r.option)for(const [zero,one] of r.solar)assert.equal(zero+one,1826);
 }
});
test("local margins require verified identity and dates and respect explicit profiles",()=>{
 for(const r of points)for(const date of ["2025-12-31","2026-01-01","2028-02-29","2030-12-31","2031-01-01"]){
  const q={method,date};
  const usual=calculatePrayerEvents({...r,...q});
  assert.deepEqual(calc(r,q),usual);
  assert.deepEqual(calc(r.id,{...q,catalogProfile:"standard"}),usual);
  const local=calc(r.id,q);
  assert.deepEqual({...local,dhuhr:usual.dhuhr,maghrib:usual.maghrib},usual);
  const active=date>="2026-01-01"&&date<"2031-01-01";
  assert.equal(local.dhuhr.utcMinute-usual.dhuhr.utcMinute,active?5:0);
  assert.equal(local.maghrib.utcMinute-usual.maghrib.utcMinute,active?3:0);
  for(const moonsightingProfile of ["general-standard","white-standard","method-2"])
   assert.deepEqual(calc(r.id,{...q,moonsightingProfile}),calculatePrayerEvents({...r,...q,moonsightingProfile}));
  for(const change of [{latitude:r.latitude+0.001},{countryCode:"ZZ"},{longitude:r.longitude-0.001},{timezone:"UTC"}]){
   const point={...r,...change};
   assert.deepEqual(createCatalogCalculator([point])(r.id,q),calculatePrayerEvents({...point,...q}));
  }
 }
});
