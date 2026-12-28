import test from "node:test";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
const {result,transfer,maxDelta}=JSON.parse(readFileSync(new URL("../site/calendar/review/minneapolis.json",import.meta.url)));
test("Minneapolis keeps published adhan, fallback and catalogue points separate",()=>{
 for(const r of Object.values(result)){
  assert.equal(r.events.length,6);
  for(const [n,x,a,b,c] of r.events)assert.ok(x<=a&&a<=b&&b<=c&&c<=n);
 }
 for(const source of ["Centre","Catalog","Fallback","Adhan"]){
  const rows=result["published"+source].events;
  rows.forEach((v,i)=>assert.deepEqual(v,result["2026-12"+source].events[i].map((n,k)=>n+result["2027-01"+source].events[i][k])));
 }
 for(const key of ["publishedCentre","publishedFallback"]){
  assert.deepEqual(result[key].histogram,{"-3":62});
  assert.equal(result[key].within60,62);
 }
 assert.equal(result.publishedAdhan.within60,0);
 assert.equal(result.publishedCatalog.events[0][3],7);
 assert.ok(result.futureCentre.events.every(e=>e[0]===334&&e[2]===334));
 assert.ok(maxDelta<0.16);
});
test("December offsets reproduce January but lose prior matches in other centres",()=>{
 assert.ok(result.januaryShift.events.every(r=>r[2]===31));
 assert.equal(result.januaryShift.within60,0);
 assert.deepEqual(result.kingstonFallback.events[0],[365,108,227,352,365]);
 assert.deepEqual(result.kingston.events[0],[365,110,227,352,365]);
 for(const k of ["kingston","kingstonFallback"])assert.equal(result[k].within60,365);
 for(const [k,r] of Object.entries(transfer)){
  assert.equal(r.loss[3],{ocean:111,london:0,kingston:56,january:0}[k]);
  const histogram={january:result["2027-01Centre"],kingston:result.kingston}[k]?.histogram;
  for(let i=0;i<4;i++){
   if(!histogram){
    assert.equal(r.loss[i],r.base[i]-r.shift[i]);
    continue;
   }
   const lost=Object.entries(histogram).filter(([v])=>Math.abs(+v)<=i&&Math.abs(+v+3)>i);
   assert.equal(r.loss[i],lost.reduce((n,[,count])=>n+count,0));
  }
 }
});
