import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createCatalogCalculator} from "../dist/index.js";

const read=n=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+n+".json",import.meta.url)));
const r=read("qatar50");
test("Doha first 118 days of 2025 complete an unbroken 708-day series",()=>{
 const prev=read("qatar49");
 assert.equal(r.combinedDays,708);
 assert.equal(r.days,118);
 assert.deepEqual(r.combined.map(v=>v[1]),[668,708,642,636,708,708]);
 assert.deepEqual(r.worseThanStandard,[]);
 for(const [j,row] of r.combined.entries()){
  assert.deepEqual(row,r.catalog[j].map((n,t)=>n+prev.combined[j][t]));
  assert.equal(row[2],708);
  if(j<4)assert.deepEqual(r.catalog[j],r.standard[j]);
  else {
   assert.deepEqual(r.standard[j],[0,9,91,118]);
   assert.deepEqual(r.fixed[j],[27,109,118,118]);
   assert.deepEqual(r.catalog[j],[48,118,118,118]);
  }
 }
});

test("Ramadan subsets keep the two exact losses visible without changing coverage",()=>{
 assert.deepEqual(r.ramadan,[
  {start:"2025-03-01",days:29,catalogExact:15,fixedExact:27,fixedGains:14,fixedLosses:2},
  {start:"2026-02-18",days:30,catalogExact:14,fixedExact:28,fixedGains:14,fixedLosses:0}
 ]);
 assert.equal(r.fixedExactLosses.length,14);
 assert.ok(r.fixedExactLosses.every(v=>v.date>="2025-03-01"&&v.date<="2025-03-29"&&v.minutes===-1));
});

test("Replay four Doha months including Ramadan",()=>{
 const calc=createCatalogCalculator([r.point]);
 let count=0;
 for(const m of r.months){
  const hash=createHash("sha256");
  for(let i=0;i<[30,29,29,30][m.month-7];i++){
   const date=new Date(Date.UTC(2025,0,++count)).toISOString().slice(0,10);
   assert.ok(date>=m.start&&date<=m.end&&date<"2025-04-29");
   const e=calc("NPZJS",{date,method:"qatar"});
   assert.equal(e.isha.utcMinute-e.maghrib.utcMinute,90);
   hash.update([date,...r.keys.map(k=>e[k].utcMinute)].join(",")+"\n");
  }
  assert.equal(hash.digest("hex"),m.engine);
 }
 assert.equal(count,118);
});
