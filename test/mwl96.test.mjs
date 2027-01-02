import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents} from "../dist/index.js";
import d from "../site/calendar/review/mwl96.json" with {type:"json"};
import previous from "../site/calendar/review/mwl95.json" with {type:"json"};

test("ICCV 2024 separates the shadow factor from a coordinate change",()=>{
 assert.equal(d.id,"NBHH4");
 assert.equal(d.days,30);
 assert.deepEqual(d.keys,["fajr","sunrise","dhuhr","asr","maghrib","isha"]);
 assert.deepEqual(d.site.range[3],[-60,-52]);
 assert.deepEqual(d.city.range[3],[-60,-52]);
 assert.deepEqual(d.city.counts[5],[0,29,30,30]);
 assert.deepEqual(d.hanafi.counts.map(c=>c[1]),Array(6).fill(30));
 assert.deepEqual(d.site.counts.map(c=>c[1]),[30,30,30,0,30,30]);
 assert.equal(previous.vista.hanafiAsr[3],0);
 assert.equal(previous.vista.counts[3][1],30);
});

test("ICCV replay keeps manual Asr independent of the other five events",()=>{
 const predictions=[d.site,d.city,d.hanafi].map(r=>{
  const times=Array.from({length:30},(_,i)=>{
   const date=new Date(Date.UTC(2024,2,11+i)).toISOString().slice(0,10);
   const p={...r.point,date,method:"mwl"};
   const e=calculatePrayerEvents({...p,madhab:r===d.hanafi?"hanafi":"standard"});
   if(r===d.site) assert.deepEqual(calculatePrayerEvents(p).asr,e.asr);
   return d.keys.map(k=>{
    assert.equal(e[k].dayOffset,0);
    const [h,m]=e[k].time.split(":").map(Number);
    return 60*h+m;
   });
  });
  assert.equal(createHash("sha256").update(JSON.stringify(times)).digest("hex"),r.prediction);
  return times;
 });
 for(let i=0;i<30;i++)for(let j=0;j<6;j++){
  const diff=predictions[2][i][j]-predictions[0][i][j];
  if(j===3)assert.ok(diff>=51&&diff<=60);
  else assert.equal(diff,0);
 }
});
