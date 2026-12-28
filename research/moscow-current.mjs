// Moscow only. Sensitivity study, not a calendar implementation.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents} from "../dist/index.js";

const point={latitude:55.741469,longitude:37.615561,timezone:"Europe/Moscow",method:"russia"};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const rows=readFileSync(process.argv[2],"utf8").trim().split(/\r?\n/);
assert.equal(createHash("sha256").update(rows.join("\n")+"\n").digest("hex"),
 "57b6ad2395fb0011c139eea9b39745f6086733d071823e4532d541060819c8c0");
const months=["03","04","05","06","07","08","10","11","12"];
const dates=months.flatMap(m=>Array.from({length:new Date(Date.UTC(2026,+m,0)).getUTCDate()},
 (_,i)=>"2026-"+m+"-"+String(i+1).padStart(2,"0")));
assert.equal(rows.length,dates.length);
const counts=()=>keys.map(()=>[0,0,0]);
const make=id=>({id,days:0,baseline:counts(),events:counts(),lost:0,exactLost:0,gained:0,nightMisses:[],quarter:0});
const intervals=[];
const total=make("moscowCurrent");
const monthly=Object.fromEntries(months.map(m=>[m,make("moscow"+m+"26")]));
const rad=Math.PI/180,phi=point.latitude*rad;
function arc(delta,altitude){
 const d=delta*rad;
 const cosine=(Math.sin(altitude*rad)-Math.sin(phi)*Math.sin(d))/(Math.cos(phi)*Math.cos(d));
 return cosine< -1?720:Math.acos(cosine)*4/rad;
}
for(const [i,row] of rows.entries()){
 const [date,...clocks]=row.split(",");
 assert.equal(date,dates[i]);
 assert.equal(clocks.length,6);
 const times=calculatePrayerEvents({...point,date});
 const base=keys.map(k=>minute(times[k].time));
 const s=new SolarTime(new Date(date),point);
 // Midpoint and end-of-UTC-day declination samples are hypotheses. Hold
 // the catalog point, real solar noon and the default afternoon fixed.
 const morning=(s.solar.declination+s.nextSolar.declination)/2;
 const evening=s.nextSolar.declination;
 const noon=s.transit*60+180;
 const rise=arc(morning,-50/60),set=arc(evening,-50/60);
 const limit=a=>a+0.3*(1440-2*a);
 const trial=[noon-Math.min(arc(morning,-18),limit(rise)),noon-rise-5,noon+5,
  base[3],noon+set+5,noon+Math.min(arc(evening,-15),limit(set))].map(Math.round);
 assert.ok(trial.every((v,k)=>v>=0&&v<1440&&(!k||v>trial[k-1])));
 // At nearest-minute precision allow both 90-second endpoints.
 const direct=noon+arc(evening,-15),sunset=noon+set,dark=1440-2*set;
 const target=minute(clocks[5]);
 const low=Math.max(0,(target-1.5-sunset)/dark);
 const high=direct<=target+1.5 ? .5 : Math.min(.5,(target+1.5-sunset)/dark);
 if(direct>=target-1.5&&low<=high)intervals.push([low,high]);
 for(const b of [total,monthly[date.slice(5,7)]]){
  b.days++;
  b.quarter+=+(Math.abs(Math.round(Math.min(direct,sunset+.25*dark))-target)<=1);
  clocks.forEach((v,k)=>{
   assert.match(v,/^([01]\d|2[0-3]):[0-5]\d$/);
   const old=Math.abs(base[k]-minute(v)),after=Math.abs(trial[k]-minute(v));
   for(const [events,d] of [[b.baseline,old],[b.events,after]]){
    events[k][0]++;events[k][1]+=+(d===0);events[k][2]+=+(d<=1);
   }
   b.lost+=+(old<=1&&after>1);
   b.gained+=+(old>1&&after<=1);
   b.exactLost+=+(old===0&&after!==0);
   if(k===5&&after>1)b.nightMisses.push([date,trial[k]-minute(v)]);
  });
 }
}
total.upper=Math.max(...intervals.map(([x])=>intervals.filter(([a,b])=>a<=x&&x<=b).length));
console.log(total.upper,total.quarter,Math.max(...total.nightMisses.map(r=>Math.abs(r[1]))));
console.log(total.events,total.baseline,total.lost,total.exactLost,total.gained);
for(const [m,b] of Object.entries(monthly)){
 b.source=m==="04"?"https://new.dumrf.ru/storage/2026/04/03/595d073fd7d3adac547c4f330ac8fc52e2b9f2a7.png":"https://dumrf.ru/img/namaz/"+m+".jpg";
 console.log(m,b.events.map(e=>e[2]).join(","),b.lost,b.nightMisses[0],b.nightMisses.at(-1));
}
writeFileSync(new URL("../site/calendar/review/moscow-current.json",import.meta.url),
 JSON.stringify([total,...months.map(m=>monthly[m])],null,2)+"\n");
