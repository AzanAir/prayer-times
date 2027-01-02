import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
const r=JSON.parse(readFileSync(new URL("../site/calendar/review/jordan60.json",import.meta.url)));
test("Amman matched January comparisons preserve the same city and Marka forecasts",()=>{
 assert.equal(r.digests["jan25.csv"],"ddf64e7022467acf5c8ff6c75688afe89180a03cf2a5790a44141266437ddadb");
 assert.equal(r.digests["jan26.csv"],"fd4eeffc489ea8921de572e1bf8ecccf5e9b622cac9adb481086ba16bf762505");
 assert.equal(r.digests["solar26.csv"],"33ec701e57f790dc734057049c401deb904167287f734434c90dcdef20f0fc46");
 assert.equal(new Set(r.dates).size,61);
 assert.ok(!r.dates.includes("2026-01-20"));
 const mins=t=>parseInt(t)*60+Number(t.slice(-2));
 const rows=r.dates.map(date=>[date,[
  mins(calculatePrayerEvents({...r.place,date}).sunrise.time),
  mins(calculatePrayerEvents({...r.place,date,latitude:31.98333,longitude:35.98333}).sunrise.time),
  mins(calculateAmmanTimetableTrial({date}).sunrise.time)
 ]]);
 assert.equal(createHash("sha256").update(JSON.stringify(rows)).digest("hex"),r.predictions);
});
test("Amman January references and astronomical sunrise stay distinct",()=>{
 assert.deepEqual(r.main.trial,[1,3,3,3]);
 assert.deepEqual(r.main,r.sameDates);
 assert.deepEqual(r.primarySolarGap,[6,7,6]);
 assert.deepEqual(r.jan25.trial,[21,31,31,31]);
 assert.deepEqual(r.jan26.trial,[19,27,27,27]);
 assert.deepEqual(r.jan26.misses,[["2026-01-01",28],["2026-01-18",27],["2026-01-19",27]]);
 assert.equal(r.additional.days,48);
 assert.equal(r.additional.trial[3],45);
 assert.equal(r.solarGap.filter(n=>n===33).length,3);
 assert.deepEqual(r.yearDifference.filter(n=>Math.abs(n)>1),[-27,-27,-26]);
 assert.deepEqual(r.physical.city,[19,30,30,30]);
 assert.deepEqual(r.physical.trial,[0,0,0,0]);
 assert.deepEqual(r.physical.loss,r.physical.city);
});
