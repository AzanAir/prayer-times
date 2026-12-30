// Fixed 1st and 15th sample from the scanned 1982 calendar. Keep readings private.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const dates=Array.from({length:24},(_,i)=>"1982-"+String(1+(i>>1)).padStart(2,"0")+(i%2?"-15":"-01"));
const sha=b=>createHash("sha256").update(b).digest("hex");
const dir="test-data/private/swarm/jordan53/";
const pdf=sha(readFileSync(dir+"study.pdf")),source=readFileSync(dir+"clocks");
assert.equal(pdf,"126d0410c9bd40618af21d8523d7b29ea8c03a7fee973a406ee1aa868fdfa9e1");
const observed=source.toString().trim().split("\n").map(row=>row.split(" ").map(x=>{
 assert.match(x,/^(?:[01]\d|2[0-3])[0-5]\d$/);
 return 60*Number(x.slice(0,2))+Number(x.slice(2));
}));
assert.equal(observed.length,24);
const result={keys,dates,pdf,transcription:sha(source),models:{}};
const all=dates.map((date,i)=>{
 const start=Date.parse(date)/60000;
 const point={latitude:32,longitude:36};
 const shared={method:"jordan",timezone:"Asia/Amman",date};
 const sun=new SolarTime(new Date(date),point);
 const events=calculatePrayerEvents({...shared,...point});
 const local=p=>keys.map(k=>p[k].utcMinute-start+120);
 assert.equal(events.dhuhr.time,format(local(events)[2]));
 const raw=[sun.hourAngle(-18,false),sun.sunrise,sun.transit,sun.afternoon(1),sun.sunset,sun.hourAngle(-18,true)];
 return {catalog:local(calculatePrayerEvents({...shared,latitude:31.95522,longitude:35.94503})),reference:local(events),
  amman:local(calculateAmmanTimetableTrial({date})),solar:raw.map(h=>Math.round(h*60)+120)};
});
function format(t){return String(Math.floor(t/60)).padStart(2,"0")+":"+String(t%60).padStart(2,"0")}
for(const id of Object.keys(all[0])){
 const runs=all.map(r=>r[id]),counters=keys.map(()=>[0,0,0,0]);
 const large=[];
 for(const [i,row] of observed.entries()){
  assert.equal(row.length,6);
  assert.ok(row.every((v,k)=>!k||v>row[k-1]));
  for(const [k,v] of row.entries()){
   const delta=runs[i][k]-v;
   if(Math.abs(delta)>3)large.push([dates[i],keys[k],delta]);
   for(let j=0;j<=3;j++)counters[k][j]+=+(Math.abs(delta)<=j);
  }
 }
 console.log(id,counters.map(r=>r[3]),large.slice(0,4));
 result.models[id]={digest:sha(JSON.stringify(runs)),counters,misses:large.length};
 if(id==="solar")result.solarOutliers=large;
}
writeFileSync("site/calendar/review/jordan53.json",JSON.stringify(result,null,2)+"\n");
