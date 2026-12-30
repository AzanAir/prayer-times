// Independent 2029 transfer. Option 2 and the one-minute retention rule were
// selected in the earlier six-calendar experiment, before these tables.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {explainPrayerEvents} from "../dist/index.js";
import {minute,readCalendar} from "./moonsighting-calendar.mjs";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
const records=[];
const counts=()=>keys.map(()=>[0,0,0,0]);
const past=JSON.parse(readFileSync("site/calendar/review/msc45.json")).filter(r=>r.method===2);
for(const {id,year,sha256:prior} of [...past,...["W5QDP","P2VDL","65ZLG","Y6DE7"].map(id=>({id,year:2029})),
 ...["2HJSG","4RYBE","D8F7Q","U7V3B"].map(id=>({id,year:2030}))]){
 const point=catalog.find(c=>c.id===id);
 const {city,latitude,longitude,timezone}=point;
 const {days,sha256,rollovers}=readCalendar("test-data/private/swarm/"+(year===2028?"msc45":year<2028?"moon7":"moon48"),point,year,2);
 if(prior&&prior!==sha256)throw Error("Historical timetable changed");
 const url="https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method=2&both=false&time=0";
 const r={id,year,city,latitude,longitude,timezone,url,sha256,days:days.length,rollovers:rollovers.length,
  base:counts(),option:counts(),retained:counts(),seconds:counts(),secondsLoss:counts(),loss:counts(),retainedLoss:counts(),exceptions:[]};
 const hash=createHash("sha256");
 for(const {date,clocks} of days){
  const input={latitude,longitude,timezone,date,method:"moonsighting",madhab:"standard"};
  const first=explainPrayerEvents(input),second=explainPrayerEvents({...input,moonsightingProfile:"method-2"});
  const a=first.events,b=second.events;
  for(const [i,k] of keys.entries()){
   const error=e=>minute(e.time)+1440*e.dayOffset-clocks[i];
   hash.update(a[k].utcMinute+"/"+b[k].utcMinute+"\n");
   const x=error(a[k]),y=error(b[k]),z=Math.abs(a[k].utcMinute-b[k].utcMinute)<=1?x:y;
   const deltaMs=(b[k].utcMinute-a[k].utcMinute)*60000+first.details[k].roundingMs-second.details[k].roundingMs;
   const w=Math.abs(deltaMs)<=60000?x:y;
   hash.update(deltaMs+"\n");
   if(Math.abs(y)>1||Math.abs(w)>1||(!x&&w))r.exceptions.push({date,k,x,y,z,w,deltaMs});
   for(let j=0;j<=3;j++){
    const f=Math.abs(x)<=j,g=Math.abs(y)<=j,h=Math.abs(z)<=j;
    r.seconds[i][j]+=+(Math.abs(w)<=j);r.secondsLoss[i][j]+=+(f&&Math.abs(w)>j);
    r.base[i][j]+=+f;r.option[i][j]+=+g;r.retained[i][j]+=+h;
    r.loss[i][j]+=+(f&&!g);r.retainedLoss[i][j]+=+(f&&!h);
   }
  }
 }
 r.engine=hash.digest("hex");
 records.push(r);
 console.log(id,year,r.seconds[5],r.secondsLoss[5],r.exceptions.length);
}
writeFileSync("site/calendar/review/moon48.json",JSON.stringify(records,null,2)+"\n");
