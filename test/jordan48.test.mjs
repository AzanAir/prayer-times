import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calculateAmmanTimetableTrial,calculatePrayerEvents} from "../dist/index.js";
const review=JSON.parse(readFileSync(new URL("../site/calendar/review/jordan48.json",import.meta.url)));
test("Amman combines unique ministry dates and keeps ambiguous rows separate",()=>{
  const {previous,newSpring,newSummer,newCombined,combined,uncertain}=review.groups;
  assert.deepEqual([previous.days,newSpring.days,newSummer.days,newCombined.days,combined.days,uncertain.days],[134,13,30,43,177,2]);
  assert.equal(review.repeats.spring,1);
  assert.equal(review.repeats["june-july"],12);
  assert.deepEqual(newSummer.trial1,[30,30,30,30,30,30]);
  assert.deepEqual(combined.trial3,[176,173,176,176,168,177]);
  for(const key of ["base0","base1","base3","trial0","trial1","trial3"]){
    assert.deepEqual(combined[key],previous[key].map((x,i)=>x+newSpring[key][i]+newSummer[key][i]));
  }
  for(const threshold of [0,1,3])assert.ok(combined["lost"+threshold].every(x=>x===0));
  for(const [i,key] of review.events.entries()){
    assert.equal(review.anomalies.filter(a=>a.key===key).length,combined.days-combined.trial3[i]);
  }
});
test("The March discontinuity is preserved in evidence and absent from the model",()=>{
  assert.equal(review.march3SunriseMinusAdjacentMean.filter(n=>n<=-50).length,7);
  for(const year of [2025,2026]){
    const times=[2,3,4].map(d=>{
      const date=year+"-03-0"+d;
      const trial=calculateAmmanTimetableTrial({date});
      const regular=calculatePrayerEvents({date,method:"jordan",latitude:31.95522,longitude:35.94503,timezone:"Asia/Amman"});
      assert.notEqual(trial.sunrise.time,regular.sunrise.time);
      const [h,m]=trial.sunrise.time.split(":").map(Number);
      return h*60+m;
    });
    assert.ok(Math.abs(times[1]-(times[0]+times[2])/2)<=1);
  }
  const odd=review.anomalies.filter(a=>a.key==="sunrise"&&a.date.startsWith("2025"));
  assert.equal(odd.length,2);
  assert.ok(odd.every(a=>a.altitude< -12));
});
