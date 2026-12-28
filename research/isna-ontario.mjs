// The December schedule names ISNA but does not print its twilight angle.
import {readFileSync,writeFileSync} from "node:fs";

import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";

import {londonMonth} from "./isna-schedules.mjs";
const clocks=londonMonth(process.argv[2]);
const city=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)))
 .find(p=>p.id==="76VMW");
assert.equal(city.city,"London · Ontario · Canada");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const studies=[];
for(const [id,latitude,longitude] of [["icswo",42.9317,-81.19197],["76VMW",city.latitude,city.longitude]]){
 const events=keys.map(()=>[0,0,0]);
 const dawn={mirror:[0,0,0],thirteen:[0,0,0]};
 for(const [j,[day,...ref]] of clocks.entries()){
  assert.equal(+day,j+1);
  assert.equal(ref.length,6);
  const date="2026-12-"+day.padStart(2,"0");
  const e=calculatePrayerEvents({method:"isna",timezone:"America/Toronto",date,latitude,longitude});
  const solar=new SolarTime(new Date(date),{latitude,longitude});
  const minute=k=>parseInt(e[k].time)*60+Number(e[k].time.slice(-2));
  const offset=minute("fajr")-e.fajr.utcMinute+Date.parse(date)/60000;
  assert.equal(offset,-300);
  const add=(a,d)=>{a[0]++;a[1]+=+(d===0);a[2]+=+(Math.abs(d)<=1);};
  keys.forEach((k,i)=>add(events[i],minute(k)-ref[i]));
  add(dawn.mirror,Math.ceil(60*(2*solar.transit-solar.hourAngle(-15,true)))+offset-ref[0]);
  add(dawn.thirteen,Math.round(60*solar.hourAngle(-13,false))+offset-ref[0]);
 }
 studies.push({id,latitude,longitude,days:clocks.length,events,dawn});
}
writeFileSync(new URL("../site/calendar/review/ontario.json",import.meta.url),JSON.stringify(studies)+"\n");
