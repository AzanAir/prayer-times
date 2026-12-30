import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";
const data=JSON.parse(readFileSync(new URL("../site/calendar/review/karachi48.json",import.meta.url)));
const {banuri,academy,yearMapping,keys}=data;
function digest(r,month,fields){
 const h=createHash("sha256");
 for(let i=0;i<r.days;i++){
  const date=new Date(Date.UTC(yearMapping,month-1,i+1)).toISOString().slice(0,10);
  const events=calculatePrayerEvents({latitude:r.latitude,longitude:r.longitude,date,method:"karachi",madhab:"hanafi",timezone:"Asia/Karachi"});
  h.update([date,...fields.map(k=>events[k].utcMinute)].join(",")+"\n");
 }
 assert.equal(h.digest("hex"),r.predictions);
}
test("Banuri Town labels Zawal separately from any Dhuhr start in four city samples",()=>{
 assert.equal(yearMapping,2026);
 assert.deepEqual(banuri.map(r=>[r.id,r.month,r.days]),[["VSUY9",12,31],["YT8KA",3,31],["6AKY6",6,30],["4MFJ8",9,30]]);
 assert.deepEqual(keys,["fajr","sunrise","dhuhr","asr","maghrib","isha"]);
 for(const r of banuri){
  assert.equal(r.hits[2],null);
  assert.equal(r.zawalVsNoon[1],r.days);
  assert.equal(r.hits.filter(c=>c!==null).length,5);
  for(const counts of r.hits.filter(Boolean))assert.deepEqual(counts.slice(1),[r.days,r.days,r.days]);
  digest(r,r.month,keys);
 }
});
test("Islamic Academy printed Zuhr is an independent perpetual control without pooling repeat years",()=>{
 assert.deepEqual(academy.map(r=>r.gifDigest),["1700b2869bfe408b9dbeca626d44c7b8c3bbc60cf835a0f39b0ebe249953cb0b","f0991a0d85730502d63c788e86a95834c7de500e81705ccc0e0be24998782377"]);
 assert.deepEqual(academy.map(r=>r.hits),[[167,365,365,365],[195,365,365,365]]);
 for(const r of academy){
  assert.equal(r.days,365);
  assert.equal(r.months.length,12);
  for(const t of [0,1,2,3])assert.equal(r.months.reduce((n,m)=>n+m.hits[t],0),r.hits[t]);
  assert.deepEqual(r.difference,{"0":r.hits[0],"-1":365-r.hits[0]});
  assert.ok(r.solar.minSeconds<0&&r.solar.maxSeconds>60);
  assert.deepEqual(Object.keys(r.alternateYears),["2025","2027","2028"]);
  for(const a of Object.values(r.alternateYears))assert.equal(a[1],365);
  digest(r,1,["dhuhr"]);
 }
});
