import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";
const {keys,rows,source}=JSON.parse(readFileSync(new URL("../site/calendar/review/france48.json",import.meta.url)));
test("French mosque declarations do not imply identical calendars or year-round fixed clocks",()=>{
 assert.deepEqual(keys,["fajr","sunrise","dhuhr","asr","maghrib","isha"]);
 assert.deepEqual(rows.map(r=>r.days),[199,31,31,31,31,30]);
 assert.deepEqual(rows.map(r=>r.invalidOrder),[0,0,0,0,0,30]);
 assert.deepEqual(rows.map(r=>r.base[5][3]),[51,0,0,0,0,26]);
 for(const r of rows){
  for(const [j,event] of r.trial.entries())for(let n=0;n<=3;n++){
   assert.equal(event[n],r.base[j][n]-r.loss[j][n]+r.gain[j][n]);
   assert.ok(event[n]<=r.days);
  }
  if(r.kind==="summer-transfer")continue;
  assert.ok(r.trial.every(c=>c[3]===r.days));
  assert.ok(r.loss.flat().every(n=>!n));
 }
 const june=rows.at(-1);
 assert.equal(june.kind,"summer-transfer");
 assert.deepEqual(june.loss[5],[0,16,23,26]);
 assert.deepEqual(rows.slice(1,5).map(r=>r.otherSite[5][3]),[0,3,0,0]);
 assert.equal(rows[1].otherLoss[3][0],11);
});
test("France standard calculations reproduce the six event digests at both mosque points",()=>{
 for(const r of rows){
  const digest=createHash("sha256");
  const {latitude,longitude}=source[r.city];
  for(let i=0;i<r.days;i++){
   const date=new Date(Date.parse(r.start)+86400000*i).toISOString().slice(0,10);
   const p=calculatePrayerEvents({latitude,longitude,date,method:"france",timezone:"Europe/Paris"});
   digest.update([date,...keys.map(k=>p[k].utcMinute)].join(",")+"\n");
  }
  assert.equal(digest.digest("hex"),r.engine);
 }
});
