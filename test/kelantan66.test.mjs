import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";
import {calculatePrayerEvents} from "../dist/index.js";
import rows from "../site/calendar/review/kelantan66.json" with {type:"json"};
test("Kelantan keeps 2018–21 Isha losses and the five 2021 outliers visible",()=>{
 assert.equal(rows.length,8);
 assert.deepEqual(rows.map(r=>r.selected[0]),[336,339,335,329,328,334,347,322]);
 assert.deepEqual(rows.map(r=>r.selected[1]),[365,365,366,364,365,365,366,361]);
 assert.deepEqual(rows.map(r=>r.controls.city18.worse),[0,0,0,0,0,0,0,1]);
 assert.deepEqual(rows.map(r=>r.controls.city17.worse),[0,0,0,1,3,1,0,2]);
 assert.deepEqual(rows.flatMap(r=>r.misses.map(m=>m.delta)),[719,720,720,-2,719]);
 for(const r of rows){
  assert.equal(r.agreement[1],r.days);
  assert.equal(r.controls.station18.hits[1],0);
  for(const c of Object.values(r.controls))for(let i=0;i<4;i++){
   assert.equal(c.hits[i]+c.gain[i]-c.loss[i],r.selected[i]);
   assert.ok(c.loss[i]<=c.worse&&c.gain[i]<=c.better);
  }
 }
 assert.deepEqual(rows[7].controls.city18.loss,[0,1,0,0]);
});
test("The historical station and point predictions reproduce the Kelantan audit",()=>{
 for(const r of rows){
  const digest=createHash("sha256");
  for(let i=1;i<=r.days;i++){
   const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
   const clock=([latitude,longitude],regional)=>{
    const t=calculatePrayerEvents({date,latitude,longitude,method:"jakim",timezone:"Asia/Kuala_Lumpur",jakimRegion:regional?"kelantan":undefined}).isha.time;
    return parseInt(t)*60+Number(t.slice(-2));
   };
   const values=[clock(r.station,true),clock(r.city,false),clock(r.city,true),clock(r.station,false)];
   if(r.zone==="KTN01")values.push(clock([6.1254,102.2381],false),clock([6.1254,102.2381],true));
   digest.update(date+" "+values.join(",")+"\n");
  }
  assert.equal(digest.digest("hex"),r.predictions);
 }
});
