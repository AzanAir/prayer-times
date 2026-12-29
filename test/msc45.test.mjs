import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";
const rows=JSON.parse(readFileSync(new URL("../site/calendar/review/msc45.json",import.meta.url)));
test("Matched committee profiles preserve one-minute London and overseas matches in 2026–28",()=>{
 assert.equal(rows.length,18);
 assert.equal(new Set(rows.map(r=>r.sha256)).size,18);
 assert.equal(new Set(rows.map(r=>r.url)).size,18);
 for(const m of [0,1,2]){
  const list=rows.filter(r=>r.method===m);
  const sum=f=>list.reduce((s,r)=>s+f(r),0);
  assert.equal(sum(r=>r.days),2192);
  assert.equal(sum(r=>r.year===2028?r.days:0),732);
  assert.equal(sum(r=>r.loss[5][0]),[0,3,8][m]);
  assert.equal(sum(r=>r.guard[5][1]),[2192,2188,2192][m]);
  assert.equal(sum(r=>r.option[5][0]),[2081,2074,2099][m]);
  assert.equal(sum(r=>r.guard[5][0]),[2081,1856,2052][m]);
  for(const r of list){
   assert.deepEqual(r.misses,[]);
   assert.equal(r.option.length,6);
   for(const c of r.option)assert.deepEqual(c.slice(1),[r.days,r.days,r.days]);
   for(const c of r.loss)assert.deepEqual(c.slice(1),[0,0,0]);
   for(const c of r.guardLoss)assert.deepEqual(c,[0,0,0,0]);
  }
 }
});
test("The committee control predictions still match the tested UTC minutes",()=>{
 for(const r of rows){
  const u=new URL(r.url),q=u.searchParams;
  assert.equal(u.origin,"https://www.moonsighting.com");
  assert.equal(Number(q.get("method")),r.method);
  const digest=createHash("sha256");
  for(let i=1;i<=r.days;i++){
   const date=new Date(Date.UTC(r.year,0,i)).toISOString().slice(0,10);
   const p={date,latitude:Number(q.get("lat")),longitude:Number(q.get("lon")),timezone:q.get("tz"),method:"moonsighting",madhab:r.method===2?"standard":"hanafi"};
   const raw=calculatePrayerEvents(p),fit=calculatePrayerEvents({...p,moonsightingProfile:"method-"+r.method});
   for(const k of ["fajr","sunrise","dhuhr","asr","maghrib","isha"])digest.update(raw[k].utcMinute+"/"+fit[k].utcMinute+"\n");
  }
  assert.equal(digest.digest("hex"),r.engine);
 }
});
