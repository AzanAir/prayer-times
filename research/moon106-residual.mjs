import {readFileSync as read,writeFileSync as write} from "node:fs";
import {clocks} from "./moon105-plan.mjs";
import {explainPrayerEvents as explain} from "../test-data/private/swarm/moon107/before/index.js";
import {minute} from "./moonsighting-calendar.mjs";
import assert from "node:assert/strict";
const out=[];
for(const r of JSON.parse(read("site/calendar/review/moon106.json")).rows.filter(r=>r.focus)){
 const {id,latitude,longitude,timezone,year,option}=r;
 const data=clocks({...r,file:"test-data/private/swarm/moon106/"+id+"-"+year+(option?"-white":"")+".html"});
 const missed=[];
 for(const [i,d] of data.entries()){
  if(d[7]==="-----")continue;
  const date=new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10);
  const {events:e,details}=explain({latitude,longitude,timezone,date,method:"moonsighting",moonsightingProfile:option?"white-standard":"general-standard"});
  const diff=(event,t)=>t==="-----"?null:((minute(event.time)-minute(t)+2160)%1440)-720;
  const delta=diff(e.isha,d[7]);
  if(Math.abs(delta)<=3)continue;
  const gap=d[6]==="-----"?null:((minute(d[7])-minute(d[6])+2160)%1440)-720;
  missed.push({date,delta,maghrib:diff(e.maghrib,d[6]),printedGap:gap,proxy:e.maghrib.estimated,limited:details.isha.twilightLimited,localAngle:details.isha.solarDepressionDegrees});
 }
 assert.equal(missed.length,r.available-r.after[3]);
 out.push({id,year,option,missed});
}
for(const option of [0,1]){
 const misses=out.filter(r=>r.option===option).flatMap(r=>r.missed);
 for(const key of ["proxy","limited","localAngle"]) console.log(option,key,Object.entries(Object.groupBy(misses,r=>r[key])).map(([k,a])=>[k,a.length]));
 console.log("missing maghrib",misses.filter(r=>r.maghrib===null).length,"gap <=0",misses.filter(r=>r.printedGap!==null&&r.printedGap<=0).length);
}
write("site/calendar/review/moon106-residual.json",JSON.stringify(out,null,2)+"\n");
