import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const {checks,prior,signals,pageAngle,baseline,days}=read("africa-points");
const astro=read("africa-solar");
const exact=r=>r.counts.reduce((n,c)=>n+c[0],0);
test("The full Africa score retains both original points and all 59 calendars",()=>{
 assert.equal(days,59*365);
 assert.deepEqual(baseline,read("spring-week").groups.AF.base);
 for(const [j,row] of baseline.entries()){
  assert.equal(row[2],57*365+checks.M3M6P.catalog.counts[j][2]+checks.TMBJ3.catalog.counts[j][2]);
  assert.ok(row[3]<days*0.99);
  assert.equal(row[1],57*365+checks.M3M6P.catalog.counts[j][1]);
 }
});
test("Abuja independent map controls retain prior hits and separate the December comparison",()=>{
 for(const [r,n,x,py] of [[checks.M3M6P,365,2128,astro.M3M6P2027],[prior,31,175,astro.M3M6P2026]]){
  assert.equal(exact(r.un),x);
  assert.equal(r.un.days,n);
  assert.ok(r.un.km>34&&r.un.km<35);
  assert.ok(r.un.loss.flat().every(v=>v===0));
  for(const a of [r.un.counts,r.territory.counts,py.un])assert.ok(a.every(c=>c[1]===n));
  assert.ok(exact(r.territory)<exact(r.un));
  assert.ok(r.geonames.counts.some(c=>c[1]<n));
 }
});
test("Only Hargeisa has a stable material longitude signal across the two reference models",()=>{
 assert.equal(signals.length,13);
 assert.deepEqual(signals.filter(r=>r.shift).map(r=>[r.id,r.shift]),[["TMBJ3",-4]]);
 const s=signals.find(r=>r.id==="TMBJ3");
 for(const key of ["sphere","wgs84"]){
  const [lo,hi]=s[key];
  assert.ok(lo< -4.9&&lo> -5.01&&hi> -3.7&&hi< -3.6);
  assert.ok(pageAngle[key][0]<0&&pageAngle[key][1]>0);
 }
 assert.equal(pageAngle.shift,0);
 const a=checks.TMBJ3;
 assert.equal(exact(a.clock),2156);
 assert.equal(exact(a.late),34);
 assert.ok(a.catalog.counts.every(c=>c[1]===0));
 assert.ok(astro.TMBJ32027.clock.every(c=>c[1]===365));
 assert.deepEqual(a.catalog.counts,a.page.counts);
});
