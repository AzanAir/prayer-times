// Fixed provider options with separate incumbent and proposed exact-match retention.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {minute,readCalendar} from "./moonsighting-calendar.mjs";
import {calculatePrayerEvents} from "../dist/index.js";
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>keys.map(()=>[0,0,0,0]);
const results=[];
for(const [folder,year,ids] of [["moon7",2026,["5ZFPR"]],["moon7",2027,["7Z46E","XPNZV","25W9J"]],["msc45",2028,["5ZFPR","5U7J7"]]]){
 for(const id of ids)for(const method of [0,1,2]){
  const p=catalog.find(c=>c.id===id);
  const {latitude,longitude,timezone}=p;
  const {days,rollovers,sha256}=readCalendar("test-data/private/swarm/"+folder,p,year,method);
  const url="https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method="+method+"&both=false&time=0";
  const r={id,city:p.city,year,method,url,sha256,days:days.length,rollovers:rollovers.length,raw:counts(),option:counts(),loss:counts(),guard:counts(),guardLoss:counts(),misses:[]};
  const digest=createHash("sha256");
  for(const {date,clocks} of days){
   const o={latitude,longitude,timezone,date,method:"moonsighting",madhab:method===2?"standard":"hanafi"};
   const raw=calculatePrayerEvents(o);
   const fit=calculatePrayerEvents({...o,moonsightingProfile:"method-"+method});
   for(const [j,key] of keys.entries()){
    digest.update(raw[key].utcMinute+"/"+fit[key].utcMinute+"\n");
    const diff=e=>minute(e.time)+1440*e.dayOffset-clocks[j];
    const a=diff(raw[key]),b=diff(fit[key]);
    const c=Math.abs(raw[key].utcMinute-fit[key].utcMinute)<=1?a:b;
    if(Math.abs(b)>1)r.misses.push([date,key,b]);
    for(let n=0;n<4;n++){
     const x=Math.abs(a)<=n,y=Math.abs(b)<=n,z=Math.abs(c)<=n;
     r.raw[j][n]+=+x;r.option[j][n]+=+y;r.loss[j][n]+=+(x&&!y);
     r.guard[j][n]+=+z;r.guardLoss[j][n]+=+(x&&!z);
    }
   }
  }
  assert.ok(r.misses.length<=40);
  r.engine=digest.digest("hex");
  results.push(r);
 }
}
writeFileSync("site/calendar/review/msc45.json",JSON.stringify(results)+"\n");
