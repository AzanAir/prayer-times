// Inputs pinned by sea-timetables.mjs. Compare latest prayer and earliest sunrise.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc,calculateJakimHistoricalZone,calculateJakimZoneEvents} from "../dist/index.js";
import "./sea-timetables.mjs";
const rows=f=>readFileSync(process.argv[2]+"/"+f+".csv","utf8").trim().split(/\r?\n/).slice(1).map(x=>x.split(","));
const minute=v=>parseInt(v)*60+Number(v.slice(-2));
const decimal=v=>v.split(":").reduce((n,k,i)=>n+Number(k)/60**i,0);
const names=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const result={},calendar=rows("published");
for(const [zone,,,,refs] of rows("locations")){
 const points=refs.split("|").map(p=>p.split(" ").map(decimal));
 const profiles={extreme:names.map(()=>0),...Object.fromEntries(points.map((_,i)=>["point"+i,names.map(()=>0)]))};
 profiles.historical=names.map(()=>0);
 const exact=names.map(()=>0),lostExact=names.map(()=>0),gained=names.map(()=>0);
 const [,city,latitude,longitude]=rows("locations").find(r=>r[0]===zone);
 const subset=calendar.filter(r=>r[0]===zone);
 assert.equal(new Set(subset.map(r=>r[1])).size,365);
 assert.equal(subset.length,365);
 for(const [,date,,...times] of subset){
  const events=points.map(([latitude,longitude])=>calc({latitude,longitude,date,method:"jakim",timezone:"Asia/Kuala_Lumpur",jakimRegion:zone.startsWith("KTN")?"kelantan":undefined}));
  const actual=calculateJakimZoneEvents({date,points:points.map(([latitude,longitude])=>({latitude,longitude})),jakimRegion:zone.startsWith("KTN")?"kelantan":undefined});
  const historical=calculateJakimHistoricalZone({zone,date});
  const base=calc({date,latitude:+latitude,longitude:+longitude,method:"jakim",timezone:"Asia/Kuala_Lumpur"});
  names.forEach((key,i)=>{
   const vs=events.map(e=>minute(e[key].time)+1440*e[key].dayOffset);
   assert.equal(minute(actual[key].time),(i===1?Math.min:Math.max)(...vs));
   const ref=minute(times[i]);
   const delta=Math.abs(minute(historical[key].time)-ref),old=Math.abs(minute(base[key].time)-ref);
   assert.ok(delta<=1, [zone,date,key,delta].join(" "));
   profiles.historical[i]+=+(delta<=1);
   exact[i]+=+(delta===0);
   lostExact[i]+=+(old===0&&delta>0);
   gained[i]+=+(old>1&&delta<=1);
   vs.forEach((v,j)=>profiles["point"+j][i]+=+(Math.abs(v-ref)<=1));
   profiles.extreme[i]+=+(Math.abs((i===1?Math.min:Math.max)(...vs)-ref)<=1);
  });
 }
 result[zone]={city,points,profiles,exact,lostExact,gained};
 console.log(zone,JSON.stringify(profiles));
}
writeFileSync(new URL("../site/calendar/review/zones.json",import.meta.url),JSON.stringify(result,null,2)+"\n");
