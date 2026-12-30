import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";
const data=JSON.parse(readFileSync(new URL("../site/calendar/review/iran48.json",import.meta.url)));
test("Iranian controls keep leap-year software and geometric checks distinct from institution counts",()=>{
 assert.equal(data.source,"software");
 assert.equal(data.year,2028);
 assert.deepEqual(data.events,["fajr","sunrise","dhuhr","asr","maghrib","isha"]);
 assert.deepEqual(data.physicalEvents,["asr","isha"]);
 assert.deepEqual(data.rows.map(r=>r.id),["2MY67","9TEVV","J63MY"]);
 assert.equal(data.total.days,1098);
 for(const key of ["software","geometry","softwareGeometry"]){
  const n=key==="software"?6:2;
  assert.equal(data.total[key].length,n);
  for(let j=0;j<n;j++){
   const sums=[0,1,2,3].map(i=>data.rows.reduce((a,r)=>a+r[key][j][i],0));
   assert.deepEqual(sums,data.total[key][j]);
   assert.deepEqual(sums.slice(1),[1098,1098,1098]);
  }
 }
 assert.deepEqual(data.total.software.map(c=>c[0]),[1064,1082,1090,419,1071,1043]);
 assert.deepEqual(data.total.geometry.map(c=>c[0]),[1083,1076]);
});
test("Iranian calendar predictions reproduce every 2028 UTC minute without private source clocks",()=>{
 for(const r of data.rows){
  assert.equal(r.days,366);
  const digest=createHash("sha256");
  for(let i=0;i<366;i++){
   const date=new Date(Date.UTC(2028,0,i+1)).toISOString().slice(0,10);
   const p=calculatePrayerEvents({latitude:r.latitude,longitude:r.longitude,date,method:"tehran",countryCode:"IR",timezone:"Asia/Tehran"});
   digest.update([date,...data.events.map(k=>p[k].utcMinute)].join(",")+"\n");
  }
  assert.equal(digest.digest("hex"),r.engine);
 }
});
