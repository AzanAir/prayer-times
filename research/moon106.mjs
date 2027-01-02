import {readFileSync as read,writeFileSync as write,existsSync} from "node:fs";
import {catalogs,clocks,hash,samples} from "./moon105-plan.mjs";
import {calculatePrayerEvents as calc,calculateCheckedOvernightEvents as checked} from "../test-data/private/swarm/moon107/before/index.js";
import {calculatePrayerEvents as old} from "../test-data/private/swarm/moon106/before/index.js";
import {minute} from "./moonsighting-calendar.mjs";
import assert from "node:assert/strict";
import Solar from "../dist/vendor/adhan/SolarTime.js";
const json=name=>JSON.parse(read(name)),folder="test-data/private/swarm/";
const sky=json(folder+"moon105/sweep.json");
const cases=json("site/calendar/review/moon105-nights.json").filter(r=>r.current!=="ok");
for(const r of json("site/calendar/review/moon105.json").rows.filter(r=>r.holdout&&r.madhab==="standard"))
 samples.push({...r,file:folder+"moon105/"+r.id+"-"+r.option+".html"});
const targets=read(folder+"moon106/scan.txt","utf8").trim().split("\n").map(line=>{
 const [id,date]=line.split(" ");
 return {id,date,option:0};
});
assert.equal(targets.length,16);
for(const {id,date,option} of [...targets,...cases.map(r=>({...r,option:1}))]){
 const year=+date.slice(0,4),file=folder+"moon106/"+id+"-"+year+(option?"-white":"")+".html";
 if(!existsSync(file))continue;
 const {latitude,longitude,timezone,city}=catalogs.find(p=>p.id===id);
 const url="https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method="+option+"&both=true&time=0";
 samples.push({id,latitude,longitude,city,timezone,year,file,url,sha256:hash(read(file)),days:year===2028?366:365,option,focus:cases.some(c=>c.id===id&&+c.date.slice(0,4)===year)?"initial":"additional"});
}
const rows=[];
for(const r of samples){
 const data=clocks(r);
 const {id,city,year,latitude,longitude,timezone,option,sha256,url,focus}=r;
 const row={id,city,latitude,longitude,timezone,year,option,sha256,url,focus,days:data.length,available:0,before:[0,0,0,0],after:[0,0,0,0],changes:[]};
 for(const [i,d] of data.entries()){
  const ms=Date.UTC(year,0,1+i),date=new Date(ms).toISOString().slice(0,10),next=new Date(ms+86400000).toISOString().slice(0,10);
  const input={latitude,longitude,timezone,method:"moonsighting",moonsightingProfile:option?"white-standard":"general-standard",date};
  const a=old(input),b=calc(input);
  assert.equal(d[0].replace(/\s+/g," "),new Date(date).toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
  const set=a.maghrib.utcMinute-3;
  const rise=ms/60000+1440+Math.round(new Solar(new Date(ms+86400000),input).sunrise*60);
  const gap=Math.round((rise-set)/7);
  const hit=!a.maghrib.estimated&&gap===5&&a.isha.utcMinute>=rise;
  // Clock-only comparison. Preserve the actual night separately through UTC order checks.
  const err=t=>d[7]==="-----"?null:((minute(a.isha.time)+t-a.isha.utcMinute-minute(d[7])+2160)%1440)-720;
  if(hit){
   assert.equal(b.isha.utcMinute,set+gap);
   const [s,u]=sky[id][next];
   assert.ok(s&&u);
   const q={...input,date:next},f=calc(q).fajr;
   const delta=err(b.isha.utcMinute);
   if(delta!==null)assert.ok(Math.abs(delta)<Math.abs(err(a.isha.utcMinute)));
   let ok=false;
   try{ok=checked(q,false).events.fajr.utcMinute>b.isha.utcMinute}catch(e){if(e.message!=="local_prayer_night_collision")throw e}
   row.changes.push({date,next,minutes:rise-set,before:err(a.isha.utcMinute),trial:err(set+gap),after:err(b.isha.utcMinute),solar:set+gap-Math.round(s+(u-s)/7),resolved:ok,fajrGap:f.utcMinute-set-gap});
  }
  assert.deepEqual({...a,isha:b.isha},b);
  if(!hit)assert.deepEqual(a,b);
  if(d[7]==="-----")continue;
  row.available++;
  for(let k=0;k<4;k++){
   row.before[k]+=+(Math.abs(err(a.isha.utcMinute))<=k);
   row.after[k]+=+(Math.abs(err(b.isha.utcMinute))<=k);
  }
 }
 if(row.changes.length||focus)console.log(id,year,option,JSON.stringify(row.changes));
 rows.push(row);
}
assert.equal(rows.length,42);
write("site/calendar/review/moon106.json",JSON.stringify({rows},null,2)+"\n");
