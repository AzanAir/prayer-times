import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {createCatalogCalculator} from "../dist/index.js";

const read=n=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+n+".json",import.meta.url)));
const r=read("qatar49");
test("Doha 1446 closes two months immediately before the previous 532 days",()=>{
 const previous=read("qatar48"),initial=read("local47").dohaModels.upward;
 assert.equal(r.combinedDays,590);
 assert.equal(r.days,58);
 assert.deepEqual(r.catalog.map(v=>v[1]),[56,58,58,58,58,58]);
 assert.deepEqual(r.combined.map(v=>v[1]),[550,590,524,518,590,590]);
 for(const [j,row] of r.combined.entries()){
  assert.deepEqual(row,r.catalog[j].map((n,t)=>n+previous.all.catalog[j][t]+initial.trial[j][t]));
  assert.equal(row[2],590);
  if(j<4)assert.deepEqual(r.catalog[j],r.standard[j]);
  else {
   assert.deepEqual(r.standard[j],[0,3,58,58]);
   assert.deepEqual(r.fixed[j],[0,55,58,58]);
   assert.deepEqual(r.catalog[j],[28,58,58,58]);
  }
 }
});

test("Replay all 58 Doha dates with the catalog selection",()=>{
 const calc=createCatalogCalculator([r.point]);
 let count=0;
 for(const m of r.months){
  const hash=createHash("sha256");
  for(let i=0;i<29;i++){
   const date=new Date(Date.UTC(2025,3,29+count++)).toISOString().slice(0,10);
   assert.ok(date>=m.start&&date<=m.end&&date<"2025-06-26");
   const e=calc("NPZJS",{date,method:"qatar"});
   assert.equal(e.isha.utcMinute-e.maghrib.utcMinute,90);
   hash.update([date,...r.keys.map(k=>e[k].utcMinute)].join(",")+"\n");
  }
  assert.equal(hash.digest("hex"),m.engine);
 }
 assert.equal(count,58);
});
