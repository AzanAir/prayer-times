import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateJakimHistoricalZone,calculateJakimZoneEvents} from "../dist/index.js";
const root="test-data/private/swarm/";
const solar=JSON.parse(readFileSync(root+"kelantan83/de421.json"));
const archives=JSON.parse(readFileSync("site/calendar/review/kelantan66.json"));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minutes=s=>{
 assert.match(s,/^(?:[01]\d|2[0-3]):[0-5]\d(?::00)?$/);
 return parseInt(s)*60+Number(s.slice(3,5));
};
const output=[];
for(const {zone,year,sha256,station} of archives.filter(r=>r.year<2020)){
 const raw=readFileSync(root+"kelantan66/"+zone+(year===2018?"-2018":"")+".json");
 assert.equal(createHash("sha256").update(raw).digest("hex"),sha256);
 const sheet=JSON.parse(raw);
 assert.deepEqual([sheet.zone,sheet.status,sheet.periodType,sheet.prayerTime.length],[zone,"OK!","duration",365]);
 const events=keys.map(key=>({key,counts:[0,0,0,0],max:0}));
 const row={zone,year,sha256,events,reminders:0,modernWithin3:0,jpl:{fajr:[0,0],isha:[0,0]}};
 const digest=createHash("sha256");
 for(const [i,source] of sheet.prayerTime.entries()){
  const d=new Date(Date.UTC(year,0,1+i)),date=d.toISOString().slice(0,10);
  assert.equal(source.date,date.slice(-2)+"-"+"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[d.getUTCMonth()]+"-"+year);
  assert.equal(source.day,d.toLocaleDateString("en-GB",{timeZone:"UTC",weekday:"long"}));
  const result=calculateJakimHistoricalZone({zone,date});
  const current=calculateJakimZoneEvents({date,points:[{latitude:station[0],longitude:station[1]}],jakimRegion:"kelantan"});
  if(Math.abs(minutes(current.fajr.time)-minutes(source.fajr))<=3)row.modernWithin3++;
  if(minutes(source.imsak)+10===minutes(source.fajr))row.reminders++;
  digest.update(JSON.stringify(result));
  for(const e of events){
   const key=e.key;
   if(key!=="fajr")assert.deepEqual(result[key],current[key]);
   const value=minutes(result[key].time),target=minutes(source[key==="sunrise"?"syuruk":key]);
   const delta=Math.abs(value-target);
   for(let j=delta;j<=3;j++)e.counts[j]++;
   e.max=Math.max(e.max,delta);
   if(key==="fajr"||key==="isha"){
    const independent=solar[zone][date][key];
    if(Math.abs(independent-target)<=1)row.jpl[key][0]++;
    if(Math.abs(independent-value)<=1)row.jpl[key][1]++;
   }
  }
 }
 console.log(zone,year,events.map(e=>e.counts[0]),row.jpl,row.reminders,row.modernWithin3);
 row.digest=digest.digest("hex");
 output.push(row);
}
assert.equal(output.length,4);
writeFileSync("site/calendar/review/kelantan83.json",JSON.stringify(output,null,2)+"\n");
