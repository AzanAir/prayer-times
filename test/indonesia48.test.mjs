import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";

const {keys,rows}=JSON.parse(readFileSync(new URL("../site/calendar/review/indonesia48.json",import.meta.url)));
test("Kemenag Ramadan samples cover two cities separately from Jakarta",()=>{
  assert.deepEqual(keys,["fajr","sunrise","dhuhr","asr","maghrib","isha"]);
  assert.deepEqual(rows.map(r=>[r.id,r.start,r.days,r.indexed]),[
    ["JMWMA","2024-03-12",29,true],
    ["JMWMA","2025-03-01",30,true],
    ["JMWMA","2026-02-19",30,true],
    ["Y4YND","2026-02-19",30,false]
  ]);
  const dates=new Set();
  for(const {id,start,days,latitude,longitude,timezone,predictions,hits,diffs,misses} of rows){
    const hash=createHash("sha256");
    for(let i=0;i<days;i++){
      const date=new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10);
      dates.add(id+date);
      const events=calculatePrayerEvents({latitude,longitude,timezone,date,method:"kemenag"});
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
  assert.equal(dates.size,119);
  assert.deepEqual(keys.map((_,j)=>rows.reduce((s,r)=>s+r.hits[j][0],0)),[114,15,18,89,51,113]);
});
