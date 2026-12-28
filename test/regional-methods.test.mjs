import test from "node:test";
import assert from "node:assert/strict";
import { calculatePrayerEvents, explainPrayerEvents } from "../dist/index.js";
import points from "../research/study-points.json" with {type:"json"};

// Official comparison rows are identified by date in the bilingual articles.
for (const [method,date,shift,reference] of [
  ["dubai","2026-02-18",-3,["05:34","06:48","12:36","15:50","18:18","19:32"]],
  ["dubai","2026-03-19",-3,["05:07","06:20","12:29","15:54","18:33","19:47"]],
  ["morocco","2026-12-27",-2,["05:56","07:28","12:33","15:08","17:30","18:50"]],
]) {
  test(method+" timetable "+date,()=>{
    const input={...points[method],method,date};
    const {events,details}=explainPrayerEvents(input);
    const physical=calculatePrayerEvents({...input,method:"mwl"}).sunrise;
    assert.equal(events.sunrise.utcMinute, physical.utcMinute + shift);
    assert.equal(details.sunrise.adjustmentMinutes,shift);
    assert.equal(details.sunrise.solarDepressionDegrees,50/60);
    assert.equal(details.asr.adjustmentMinutes,0);
    for(const [index,key] of ["fajr","sunrise","dhuhr","asr","maghrib","isha"].entries()){
      const minutes=s=>parseInt(s,10)*60+Number(s.slice(-2));
      assert.ok(Math.abs(minutes(events[key].time)-minutes(reference[index]))<=1,key);
    }
  });
}
test("Gulf is fixed throughout the year, including Bahrain’s short twilight dates",()=>{
  for(const date of ["2026-03-21","2026-09-22"]){
    const {details,events}=explainPrayerEvents({latitude:26.22,longitude:50.59,
      timezone:"Asia/Bahrain",date,method:"gulf"});
    assert.equal(details.fajr.solarDepressionDegrees,19.5);
    assert.equal(events.isha.utcMinute-events.maghrib.utcMinute,90);
  }
});
test("Moscow DUM RF comparison separates direct twilight from the night limit",()=>{
  const values=date=>explainPrayerEvents({...points.russia,method:"russia",date});
  const first=values("2021-04-13"), last=values("2021-05-12");
  assert.equal(first.details.fajr.solarDepressionDegrees,16);
  assert.equal(first.details.isha.solarDepressionDegrees,15);
  assert.equal(first.events.fajr.time,"03:23");
  assert.equal(first.events.isha.time,"21:30");
  assert.ok(last.details.fajr.twilightLimited && last.details.isha.twilightLimited);
  assert.equal(last.events.fajr.time,"02:18");
  assert.equal(last.events.isha.time,"22:27");
  const winter=values("2026-12-27");
  assert.equal(winter.events.fajr.time,"06:53");
  assert.equal(winter.events.isha.time,"18:00");
});
