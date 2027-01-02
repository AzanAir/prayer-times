import {readFileSync as read,writeFileSync as write} from "node:fs";
import {days,error} from "./moon107-plan.mjs";
import {sets} from "./moon119-samples.mjs";
import {calculatePrayerEvents as calc} from "../test-data/private/swarm/moon120/before/index.js";
const json=f=>JSON.parse(read(f));
import {minute} from "./moonsighting-calendar.mjs";
import Solar from "../dist/vendor/adhan/SolarTime.js";
const trial=json("site/calendar/review/moon119-dawn.json");
const results=[];
for(const r of sets){
 const data=[...days(r,"standard")];
 for(const [i,{q,ref}] of data.entries()){
 const row=trial.find(c=>r.id===c.id&&q.date===c.date&&c.reminderGap>0&&c.night>20&&c.candidate<0);
 if(!row)continue;
 const b=calc(q);
 const u=Date.parse(q.date)/60000+Math.round(new Solar(new Date(q.date),q).sunrise*60);
 const offset=minute(b.dhuhr.time)+Date.parse(q.date)/60000-b.dhuhr.utcMinute;
 const diff=(t,p)=>t==="-----"?null:Math.abs(((p+offset-minute(t))%1440+2160)%1440-720)
 const before=[error(b.fajr,ref[0]),error(b.sunrise,ref[1])];
 const after=[diff(ref[0],u-Math.max(5,Math.round(row.night/7))),diff(ref[1],u)];
 results.push({id:r.id,option:r.option,date:q.date,night:row.night,before,after})
 }
}
write("site/calendar/review/moon119-trial.json",JSON.stringify(results)+"\n");
