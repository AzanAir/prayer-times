import {readFileSync} from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {calculateMoscowTimetableTrial,calculatePrayerEvents} from "../dist/index.js";
const {sources,rows,current,digest}=JSON.parse(readFileSync(new URL("../site/calendar/review/moscow57.json",import.meta.url)));
const get=id=>rows.find(r=>r.id===id);
test("The summer control distinguishes 92 fresh Fajr rows from the July calibration",()=>{
 assert.equal(digest,"f11f07f37bfa2c794792c6630620736a5f9569ef2f51da94589c6cfd202111a3");
 assert.deepEqual(sources.map(s=>s.month),["2023-08","2024-06","2024-08"]);
 assert.deepEqual(sources.map(s=>get(s.month).days),[31,30,31]);
 const {baseline,limit,fixed,physical,guarded}=get("new").models;
 assert.deepEqual(baseline.counts,[1,2,3,12]);
 assert.equal(limit.counts[3],21);
 assert.equal(fixed.counts[3],91);
 assert.deepEqual(physical.counts,[4,92,92,92]);
 assert.equal(physical.lost[0],1);
 assert.deepEqual(guarded.counts,[5,92,92,92]);
 assert.deepEqual(guarded.lost,[0,0,0,0]);
 assert.equal(guarded.gained,80);
 for(const {days,models} of rows)for(const model of Object.values(models)){
  assert.equal(model.counts[3],models.baseline.counts[3]+model.gained-model.lost[3]);
  assert.ok(model.counts.every((n,i)=>n<=days&&n>=(model.counts[i-1]??0)));
 }
});
test("The historical Fajr slope fails in newer summers and stays bounded to the studied months",()=>{
 for(const year of ["2025","2026"])assert.equal(get(year).models.limit.counts[3],92);
 assert.deepEqual(["2025","2026"].map(id=>get(id).models.guarded.counts[3]),[37,36]);
 for(const date of ["2019-12-31","2027-02-01"])
  assert.throws(()=>calculateMoscowTimetableTrial({date}),RangeError);
});
test("The 2027 Moscow widget is one winter day with six independent civil timestamps",()=>{
 assert.equal(current.date,"2027-01-01");
 assert.deepEqual(current.baseline,[15,7,-4,0,-6,1]);
 assert.deepEqual(current.v25,[0,2,1,0,-1,1]);
 assert.deepEqual(current.v26,current.v25);
 const location={latitude:55.741469,longitude:37.615561,method:"russia",timezone:"Europe/Moscow"};
 const events=calculatePrayerEvents({...location,date:current.date});
 for(const k of current.keys)assert.equal(events[k].dayOffset,0);
});
