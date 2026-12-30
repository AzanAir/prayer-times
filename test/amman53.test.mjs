import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculateAmmanTimetableTrial,calculatePrayerEvents} from "../dist/index.js";
const r=JSON.parse(readFileSync(new URL("../site/calendar/review/amman53.json",import.meta.url)));
test("Amman secondary March series preserves both ministry-index conflicts",()=>{
 assert.equal(r.days,30);
 assert.deepEqual(r.eastSunriseGaps,{"5":2,"6":28});
 assert.deepEqual(r.differences,[
  {date:"2025-03-01",key:"fajr",radioMinusIndex:1,trialMinusRadio:0},
  {date:"2025-03-03",key:"sunrise",radioMinusIndex:50,trialMinusRadio:0}
 ]);
 assert.deepEqual(r.trial.map(v=>v[0]),[27,28,30,25,27,30]);
 assert.ok(r.trial.every(v=>v[1]===30));
});
test("Thirty Amman dates preserve the original trial and Marka sunrise",()=>{
 const hash=createHash("sha256");
 for(let i=1;i<=30;i++){
  const date="2025-03-"+String(i).padStart(2,"0");
  const trial=calculateAmmanTimetableTrial({date});
  const sunrise=calculatePrayerEvents({...r.east,date}).sunrise;
  assert.equal(sunrise.utcMinute-trial.sunrise.utcMinute,6);
  hash.update([date,...r.keys.map(k=>trial[k].utcMinute),sunrise.utcMinute].join(",")+"\n");
 }
 assert.equal(hash.digest("hex"),r.engine);
});
