import {readFileSync} from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {calculateMoscowTimetableTrial} from "../dist/index.js";
const data=JSON.parse(readFileSync(new URL("../site/calendar/review/moscow58.json",import.meta.url)));
const get=id=>data.rows.find(r=>r.id===id);
test("The new Moscow May and June sample excludes the repeated April 2025 observations",()=>{
 assert.equal(data.duplicate,60);
 assert.deepEqual(data.sources.map(s=>s.month),["2023-05","2023-06","2025-04"]);
 assert.equal(data.first115,"2023-05-14");
 assert.equal(get("new").days,61);
 const {baseline,spring,seasonal,protectedSeasonal}=get("new").models;
 assert.deepEqual(baseline.counts,[2,4,5,7]);
 assert.deepEqual(spring.counts,[15,51,52,53]);
 assert.deepEqual(seasonal.counts,[14,60,61,61]);
 assert.deepEqual(seasonal.lost,[2,0,0,0]);
 assert.deepEqual(protectedSeasonal.counts,[16,59,61,61]);
 assert.deepEqual(protectedSeasonal.lost,[0,0,0,0]);
 assert.equal(protectedSeasonal.gained,54);
 for(const [key,model] of Object.entries(get("new").models)){
  assert.equal(model.counts[3],baseline.counts[3]+model.gained-model.lost[3]);
  for(let i=0;i<4;i++)assert.equal(model.counts[i],get("2023-05").models[key].counts[i]+get("2023-06").models[key].counts[i]);
 }
});
test("The two April calendars diverge before the May controls",()=>{
 assert.deepEqual(data.transitions,[
  {year:2024,oneMinuteSequence:"2024-04-16",springMiss:null,rule25Miss:"2024-04-18"},
  {year:2025,oneMinuteSequence:"2025-04-23",springMiss:"2025-04-18",rule25Miss:null},
 ]);
 assert.equal(get("2024-04").models.rule25.counts[3],17);
 assert.equal(get("2025-04").models.spring.counts[3],17);
 for(const date of ["2027-04-18"])
  assert.throws(()=>calculateMoscowTimetableTrial({date}),RangeError);
});
