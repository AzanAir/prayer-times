import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {inverse} from "../research/reference-distance.mjs";

const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const {M3M6P2027:abuja,M3M6P2026:dec,TMBJ32027:hargeisa}=read("africa45");
const total=(m,k=1,field="counts")=>m[field].reduce((n,r)=>n+r[k],0);

test("The African residuals cover exactly two sites in the 2027 district comparison",()=>{
 const coverage=read("district-coverage");
 const sites=coverage.sites.filter(r=>r.region==="AF");
 const africa=coverage.groups.AF;
 assert.deepEqual([africa.locations,africa.full,africa.days],[59,59,21535]);
 for(const [i,e] of africa.direct.events.entries()){
  assert.equal(africa.days-e[1],730-abuja.catalog.counts[i][1]-hargeisa.catalog.counts[i][1]);
 }
 const exceptions=sites.filter(r=>r.direct.some(e=>e[1]!==365));
 assert.deepEqual(exceptions.map(r=>r.id).sort(),["M3M6P","TMBJ3"]);
 for(const s of exceptions){
  const local=s.id==="M3M6P"?abuja:hargeisa;
  assert.deepEqual(local.catalog.counts,s.direct);
  for(const candidate of Object.values(local))for(const field of ["counts","ephem"]){
   assert.equal(candidate[field].length,6);
   for(const e of candidate[field]){
    assert.equal(e.length,4);
    assert.ok(e.every((v,i)=>Number.isInteger(v)&&v>=(e[i-1]??0)&&v<=365));
   }
  }
 }
});

test("The former Abuja name fits multiple locations and cannot identify the current capital",()=>{
 for(const period of [abuja,dec]){
  for(const key of ["sulejaGetty","sulejaGeo","un"]){
   const model=period[key];
   assert.ok(model.fromCatalogKm>30);
   assert.equal(total(model),6*model.days);
   assert.equal(total(model,1,"ephem"),6*model.days);
   assert.equal(total(model,0,"loss"),0);
  }
  assert.ok(total(period.un,0)>total(period.sulejaGeo,0));
  assert.ok(total(period.sulejaGeo,0)>total(period.sulejaGetty,0));
 }
 assert.deepEqual([abuja.catalog.days,dec.catalog.days],[365,31]);
 assert.deepEqual([total(abuja.catalog),total(abuja.mosque),total(abuja.mosque,1,"loss")],[1934,1556,378]);
 assert.deepEqual([total(dec.catalog),total(dec.mosque)],[167,126]);
 assert.deepEqual(["sulejaGetty","sulejaGeo","mosque"].map(k=>+inverse(abuja.un.point,abuja[k].point,true).km.toFixed(2)),[5.51,3.91,39.17]);
});

test("Hargeisa one-degree trial duplicates the four-minute shift far outside the airport distance",()=>{
 const {catalog,arp,eastDegree,eastMinute}=hargeisa;
 assert.equal(eastDegree.point[0],catalog.point[0]);
 assert.equal(eastDegree.point[1]-catalog.point[1],1);
 assert.ok(Math.abs(catalog.fromAirportKm-6)<1);
 assert.ok(eastDegree.fromAirportKm>107);
 assert.deepEqual([total(catalog),total(arp),total(eastDegree),total(eastDegree,1,"ephem")],[0,0,2190,2190]);
 assert.equal(eastDegree.differentFromMinusFour,0);
 assert.equal(eastMinute.differentFromMinusFour,19);
 assert.deepEqual(eastDegree.counts,read("africa-points").checks.TMBJ3.clock.counts);
});
