import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { calculatePrayerEvents } from "../dist/index.js";

const {records,groups,keys} = JSON.parse(readFileSync(new URL("../site/calendar/review/moon60.json",import.meta.url)));
test("Moonsighting option 2 and a one-minute guard on distinct saved annual tables",()=>{
  assert.equal(records.length,23);
  assert.equal(new Set(records.map(r=>r.id)).size,19);
  assert.equal(new Set(records.map(r=>r.id+"-"+r.year)).size,23);
  assert.equal(new Set(records.map(r=>r.sha256)).size,23);
  assert.deepEqual(records[0].lostDates.map(r=>[r.date,r.key,r.change]),[
    ["2026-05-12","isha",1],["2026-05-17","isha",1],["2026-07-01","isha",-1],["2026-07-13","isha",-1]]);
  for(const [name,rows] of Object.entries({london2026:records.slice(0,1),prior:records.filter(r=>r.old),additional:records.filter(r=>!r.old),all:records})) {
    const group=groups[name];
    for(const key of Object.keys(group)){
      const sum=f=>rows.reduce((s,r)=>s+f(r[key]),0);
      if(typeof group[key]==="number") assert.equal(group[key],sum(x=>x));
      else for(const i of keys.keys()) for(let t=0;t<=3;t++) assert.equal(group[key][i][t],sum(x=>x[i][t]));
    }
    assert.deepEqual(group.red.slice(0,5),group.guard.slice(0,5));
    assert.ok(group.red.every(h=>h[1]===group.days));
    assert.ok(group.guardLoss.flat().every(n=>!n));
  }
  assert.deepEqual(groups.additional.guardLossVsRed[5],[269,18,0,0]);
  assert.deepEqual(groups.all.guardGainVsRed[5],[54,0,0,0]);
  assert.deepEqual(groups.all.guardLossVsRed[5],[444,23,0,0]);
  assert.deepEqual(groups.all.red[5],[7863,8398,8398,8398]);
  assert.deepEqual(groups.all.guard[5],[7473,8375,8398,8398]);
});
test("Reproduce both profiles without private calendars",()=>{
  for(const r of records){
    const {latitude,longitude,timezone,year}=r;
    const hash=createHash("sha256");
    let switches=0;
    for(let i=0;i<r.days;i++){
      const date=new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10);
      const input={latitude,longitude,timezone,date,method:"moonsighting",madhab:"standard"};
      const a=calculatePrayerEvents(input),b=calculatePrayerEvents({...input,moonsightingProfile:"method-2"});
      for(const key of keys) hash.update(a[key].utcMinute+"/"+b[key].utcMinute+"\n");
      if(Math.abs(b.isha.utcMinute-a.isha.utcMinute)===1) switches++;
    }
    assert.equal(switches,r.oneMinuteSwitches);
    assert.equal(hash.digest("hex"),r.engine);
  }
});
