import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents} from "../dist/index.js";
import data from "../site/calendar/review/mwl95.json" with {type:"json"};
import previous from "../site/calendar/review/mwl48.json" with {type:"json"};

test("Minhaj keeps the Makkah exception and both dates separate from mosque scores",()=>{
 assert.deepEqual(data.dates,["2026-12-30","2027-01-01"]);
 assert.equal(new Set(data.portal.map(p=>p.id)).size,8);
 for(const p of data.portal){
  const before=previous.portal.find(b=>b.id===p.id);
  assert.notEqual(before.digest,p.digest);
  if(p.id==="9TBAN"){
   assert.deepEqual([before.delta[5],p.delta[5]],[-16,-15]);
   assert.deepEqual(p.umm,Array(6).fill(0));
   assert.deepEqual(p.counts[5],[0,0,0,0]);
  }else assert.deepEqual(p.counts.map(c=>c[1]),Array(6).fill(2));
 }
});
test("MWL Vista covers all six starts across the Pacific time transition",()=>{
 const v=data.vista;
 assert.equal(v.days,30);
 assert.deepEqual(v.counts.map(c=>c[1]),Array(6).fill(30));
 assert.deepEqual(v.hanafiAsr,[0,0,0,0]);
 assert.deepEqual(v.clockChange,Array(6).fill(60));
 const times=Array.from({length:30},(_,i)=>{
  const date=new Date(Date.UTC(2026,1,18+i)).toISOString().slice(0,10);
  const e=calculatePrayerEvents({...v.point,date,method:"mwl",madhab:"standard"});
  return data.keys.map(k=>{
   assert.equal(e[k].dayOffset,0);
   const [h,m]=e[k].time.split(":").map(Number);
   return 60*h+m;
  });
 });
 assert.equal(createHash("sha256").update(JSON.stringify(times)).digest("hex"),v.prediction);
});
