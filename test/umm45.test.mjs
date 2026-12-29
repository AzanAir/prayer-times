import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";

const s=JSON.parse(readFileSync(new URL("../site/calendar/review/umm45.json",import.meta.url)));
test("Makkah 1448 controls preserve the full printed year, overlap and rounding losses",()=>{
 assert.equal(s.digest,"b6846d3d48c42fa400fe47b68ce75e149be6b573d74ebe11a17c470ce904cefa");
 assert.deepEqual([s.start,s.end,s.days,s.overlap],["2026-06-16","2027-06-05",355,2]);
 assert.equal(s.months.length,12);
 let start=Date.parse(s.start);
 for(const [i,m] of s.months.entries()){
  assert.equal(m.month,i+1);
  assert.ok(m.days===29||m.days===30);
  assert.equal(Date.parse(m.start),start);
  start+=86400000*m.days;
  assert.equal(Date.parse(m.end),start-86400000);
  assert.deepEqual(m.default.slice(0,5),m.ramadan.slice(0,5));
  if(i!==8)assert.deepEqual(m.default,m.ramadan);
 }
 assert.equal(start,Date.parse(s.end)+86400000);
 for(const key of ["default","ramadan","ephem","rounded"]){
  for(const [i,r] of s[key].entries())for(const [n,value] of r.entries()){
   assert.equal(value,s.months.reduce((sum,m)=>sum+m[key][i][n],0));
  }
 }
 assert.deepEqual(s.default.map(r=>r[1]),[355,355,355,355,354,325]);
 assert.deepEqual(s.ramadan.map(r=>r[1]),[355,355,355,355,354,354]);
 assert.deepEqual(s.ephem.map(r=>r[1]),s.ramadan.map(r=>r[1]));
 assert.deepEqual(s.rounded.map(r=>r[1]),[355,355,355,355,355,355]);
 assert.deepEqual(s.exactLoss,[64,6,5,18,9,9]);
 assert.deepEqual(s.outliers,["maghrib","isha"].map(key=>({date:"2026-10-15",key,error:-2,solarError:-2})));
});

test("Makkah printed Ramadan trial only changes the 29 Isha intervals selected by the caller",()=>{
 const ramadan=s.months[8];
 assert.deepEqual([ramadan.start,ramadan.end,ramadan.days],["2027-02-08","2027-03-08",29]);
 assert.equal(ramadan.default[5][1],0);
 assert.equal(ramadan.ramadan[5][1],29);
 for(let i=0;i<s.days;i++){
  const date=new Date(Date.parse(s.start)+86400000*i).toISOString().slice(0,10);
  const p={date,method:"umm-al-qura",latitude:21.399587,longitude:39.820917,timezone:"Asia/Riyadh"};
  const rule=date>=ramadan.start&&date<=ramadan.end;
  const raw=calculatePrayerEvents(p),adjusted=calculatePrayerEvents({...p,ramadanNight:rule});
  for(const key of ["fajr","sunrise","dhuhr","asr","maghrib"])assert.deepEqual(adjusted[key],raw[key]);
  assert.equal(raw.isha.utcMinute-raw.maghrib.utcMinute,90);
  assert.equal(adjusted.isha.utcMinute-adjusted.maghrib.utcMinute,rule?120:90);
 }
});
