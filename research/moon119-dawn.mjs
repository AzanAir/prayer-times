import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc,calculateCheckedOvernightEvents as checked} from "../test-data/private/swarm/moon120/before/index.js";
import Solar from "../dist/vendor/adhan/SolarTime.js";
const sites=JSON.parse(read("../location-catalog/locations.json")).filter(s=>Math.abs(s.latitude)>=65);
const sky=JSON.parse(read("test-data/private/swarm/moon105/sweep.json"));
const rows=[];
for(const s of sites)for(let y=2025;y<=2029;y++){
 let prior;
 for(let ms=Date.UTC(y,3,1);ms<Date.UTC(y,6,1);ms+=86400000){
  const date=new Date(ms).toISOString().slice(0,10);
  const q={...s,date,method:"moonsighting",moonsightingProfile:"general-standard"};
  const a=calc(q);
  if(prior&&!prior.maghrib.estimated&&a.sunrise.estimated){
   const [set,rise]=sky[s.id][date];
   assert.ok(set&&rise);
   const actual=ms/60000+Math.round(new Solar(new Date(ms),s).sunrise*60);
   const night=actual-prior.maghrib.utcMinute+3;
   const candidate=actual-Math.max(5,Math.round(night/7));
   let check;
   try{check=checked(q,false).events.fajr.utcMinute-rise}
   catch(e){if(e.message!=="local_prayer_night_collision")throw e;check=null}
   rows.push({id:s.id,date,night,solarNight:rise-set,proxySunrise:a.sunrise.utcMinute-rise,
    fajr:a.fajr.utcMinute-rise,checkedFajr:check,isha:prior.isha.utcMinute-rise,
    candidate:candidate-rise,reminderGap:candidate-10-prior.isha.utcMinute});
  }
  prior=a;
 }
}
console.log(rows.length,rows.filter(r=>r.checkedFajr===null).length,rows.filter(r=>r.isha>=0).length,
 rows.filter(r=>r.night>20&&r.reminderGap>0&&r.candidate<0).length);
write("site/calendar/review/moon119-dawn.json",JSON.stringify(rows)+"\n");
