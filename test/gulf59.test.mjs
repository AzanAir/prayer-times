import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";

const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
test("Gulf and Egypt share five events in the ESA control but cannot share its Isha score",()=>{
  const {results,keys,source,eligible}=read("gulf59");
  const reference=read("egypt55");
  assert.equal(eligible,false);
  assert.equal(source,reference.source);
  assert.deepEqual(keys,reference.keys);
  assert.equal(results.length,4);
  const dates=new Set();
  for(const {id,start,days,sha256,within1,within3,gaps} of results){
    const row=reference.rows.find(r=>r.id===id&&r.start===start);
    assert.equal(row.sha256,sha256);
    assert.equal(row.days,days);
    assert.equal(row.hits[5][1],days);
    assert.deepEqual(within1,[days,days,days,days,days,0]);
    assert.deepEqual(within3,within1);
    assert.equal(Object.values(gaps).reduce((a,b)=>a+b),days);
    assert.ok(Object.keys(gaps).every(n=>Math.abs(90-Number(n))>3));
    const {latitude,longitude,timezone}=row;
    for(let i=0;i<days;i++){
      const date=new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10);
      dates.add(id+date);
      const events=method=>calculatePrayerEvents({latitude,longitude,timezone,date,method});
      const gulf=events("gulf"),egypt=events("egypt");
      for(const key of keys.slice(0,5)) assert.equal(gulf[key].utcMinute,egypt[key].utcMinute);
      assert.equal(gulf.isha.utcMinute-gulf.maghrib.utcMinute,90);
      assert.notEqual(gulf.isha.utcMinute,egypt.isha.utcMinute);
    }
  }
  assert.equal(dates.size,122);
});
