import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
const r=JSON.parse(readFileSync(new URL("../site/calendar/review/amman62.json",import.meta.url)));
test("Amman secondary sunrise table stays distinct from 27 common ministry dates",()=>{
 assert.equal(r.digests["visual.json"],"11bf07d255a4265f9b4c8a4ab1ec4069205fd02e86ed0800df5d9f784436b9ec");
 assert.equal(r.paired,27);
 assert.deepEqual(r.absent,["2026-03-07","2026-03-12","2026-03-20"]);
 assert.deepEqual(r.delta,{"1":11,"2":16});
 assert.deepEqual(r.civil,{date:"2026-03-01",vsMinistry:0,vsUniversity:-1});
 assert.deepEqual(r.sharedUniversity.trial,[0,10,27,27]);
 assert.deepEqual(r.sharedUniversity.dip,[21,27,27,27]);
 assert.deepEqual(r.university.dip,[24,30,30,30]);
 assert.deepEqual(r.ministry.trial,[26,27,27,27]);
 assert.deepEqual(r.ministry.dip,[0,5,27,27]);
 assert.deepEqual(r.ministry.atmosphere,[20,27,27,27]);
});
test("All six physical and timetable controls still miss the three indexed January readings",()=>{
 assert.deepEqual(r.jan.map(v=>v.date),["2026-01-01","2026-01-18","2026-01-19"]);
 for(const row of r.jan)assert.ok(row.delta.length===6&&row.delta.every(v=>v>=26));
 const h=createHash("sha256");
 const dates=[...r.jan.map(x=>x.date),...Array.from({length:30},(_,i)=>new Date(Date.UTC(2026,1,19+i)).toISOString().slice(0,10))];
 const min=e=>parseInt(e.sunrise.time)*60+Number(e.sunrise.time.slice(-2));
 for(const date of dates){
  const o={date,method:"jordan",timezone:"Asia/Amman"};
  const a=min(calculatePrayerEvents({...o,latitude:31.95522,longitude:35.94503}));
  const b=min(calculatePrayerEvents({...o,latitude:31.98333,longitude:35.98333}));
  const c=min(calculateAmmanTimetableTrial({date}));
  h.update([date,a,b,c].join(",")+"\n");
 }
 assert.equal(h.digest("hex"),r.predictions);
});
