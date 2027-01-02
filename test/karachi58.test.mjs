import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";

test("Karachi · independent Dawat-e-Islami Dhuhr columns in December 2027",()=>{
  const {institution,month,event,rows}=JSON.parse(readFileSync(new URL("../site/calendar/review/karachi58.json",import.meta.url)));
  assert.deepEqual([institution,month,event],["Dawat-e-Islami","2027-12","dhuhr"]);
  assert.deepEqual(rows.map(x=>[x.id,x.minSeconds,x.maxSeconds,x.roundedMinutes]),[
    ["VSUY9",-43,12,[20,31,31,31]],
    ["Z48SR",-47,11,[26,31,31,31]]
  ]);
  for(const {days,latitude,longitude,timezone,predictions,absoluteSeconds} of rows){
    assert.equal(days,31);
    assert.deepEqual(absoluteSeconds,[31,31,31]);
    assert.equal(timezone,"Asia/Karachi");
    const hash=createHash("sha256");
    for(let i=1;i<=days;i++){
      const date=month+"-"+String(i).padStart(2,"0");
      const noon=calculatePrayerEvents({latitude,longitude,timezone,date,method:"karachi",madhab:"hanafi"}).dhuhr;
      assert.equal(noon.estimated,false);
      hash.update(date+","+noon.utcMinute+"\n");
    }
    assert.equal(hash.digest("hex"),predictions);
  }
});
