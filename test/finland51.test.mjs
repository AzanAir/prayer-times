import {calculatePrayerEvents} from "../dist/index.js";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

const report=JSON.parse(readFileSync(new URL("../site/calendar/review/finland51.json",import.meta.url)));
test("MWL Finland 2010 keeps clock gaps, annual fractions and five-minute ramps separate",()=>{
  const {cities,keys,overall,diagnostic,internal}=report;
  assert.equal(Object.keys(cities).length,19);
  assert.equal(cities["3A2X2"].city,"Mariehamn");
  assert.deepEqual(overall.base.map(s=>s.days),[6935,6935,6935,6935,6931,6935]);
  assert.deepEqual(overall.base.map(s=>s.hits[3]),[4086,3943,6935,5761,3967,46]);
  assert.equal(report.unprinted.length,4);
  assert.equal(diagnostic.ishaBeforeMidnight.hits[1],4229);
  assert.equal(diagnostic.ishaAfterMidnight.days,110);
  assert.equal(overall.original.isha17.hits[3],0);
  assert.equal(overall.original.isha18.hits[3],4239);
  assert.deepEqual(internal.adjustment.map(s=>s.hits[0]),[582,567]);
  assert.deepEqual(internal.ratio.map(s=>s.hits[3]),[2006,2025]);
  for(const [j,key] of ["fajr18","isha18"].entries()){
    assert.equal(overall.original[key].days+overall.ratio[j].days+overall.adjusted[j].days,6935);
  }
  const hash=createHash("sha256");
  for(const [id,{latitude,longitude,timezone}] of Object.entries(cities)){
    for(let i=0;i<365;i++){
      const date=new Date(Date.UTC(2010,0,i+1)).toISOString().slice(0,10);
      const times=calculatePrayerEvents({date,latitude,longitude,timezone,method:"mwl"});
      hash.update([id,date,...keys.map(k=>times[k].utcMinute)].join(",")+"\n");
    }
  }
  assert.equal(hash.digest("hex"),report.predictions);
});
