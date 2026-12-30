import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";

const {keys,rows}=JSON.parse(readFileSync(new URL("../site/calendar/review/egypt55.json",import.meta.url)));
test("Egypt · ESA winter and summer controls outside Cairo",()=>{
  assert.deepEqual(keys,["fajr","sunrise","dhuhr","asr","maghrib","isha"]);
  assert.deepEqual(rows.map(r=>[r.id,r.start,r.days,r.latitude,r.longitude]),[
    ["M4ZER","2027-01-01",31,31.201965,29.94805],
    ["M4ZER","2027-06-01",30,31.201965,29.94805],
    ["9ZSS2","2027-01-01",31,24.09343,32.90704],
    ["9ZSS2","2027-06-01",30,24.09343,32.90704]
  ]);
  const dates=new Set();
  for(const {id,start,days,latitude,longitude,timezone,predictions,hits,diffs,misses} of rows){
    assert.equal(timezone,"Africa/Cairo");
    const hash=createHash("sha256");
    for(let i=0;i<days;i++){
      const date=new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10);
      dates.add(id+date);
      const events=calculatePrayerEvents({latitude,longitude,timezone,date,method:"egypt"});
      hash.update([date,...keys.map(k=>events[k].utcMinute)].join(",")+"\n");
    }
    assert.equal(hash.digest("hex"),predictions,id+" "+start);
    assert.deepEqual(misses,[]);
    for(const j of keys.keys()){
      const histogram=diffs[j];
      assert.equal(Object.values(histogram).reduce((a,b)=>a+b),days);
      assert.ok(Object.keys(histogram).every(d=>Math.abs(d)<=1));
      assert.deepEqual(hits[j],[histogram[0],days,days,days]);
    }
  }
  assert.equal(dates.size,122);
  assert.deepEqual(keys.map((_,j)=>rows.reduce((s,r)=>s+r.hits[j][0],0)),[109,109,116,119,114,112]);
});
