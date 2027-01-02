import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import {days,error} from "./moon107-plan.mjs";
import {sets} from "./moon119-samples.mjs";
import {calculatePrayerEvents as old} from "../test-data/private/swarm/moon119/before/index.js";
import {calculatePrayerEvents as calc} from "../test-data/private/swarm/moon120/before/index.js";
import assert from "node:assert/strict";
const rows=[];
for(const r of sets)for(const madhab of ["standard","hanafi"]){
 const {id,latitude,longitude,timezone,city,year,option,days:count,url,sha256}=r;
 const counts=()=>({available:0,before:[0,0,0,0],after:[0,0,0,0]});
 const row={id,latitude,longitude,timezone,city,year,option,days:count,url,sha256,madhab,pin:r.holdout?r.pin:undefined,fajr:counts(),isha:counts(),changes:[]};
 const h=createHash("sha256");
 for(const {q,ref} of days(r,madhab)){
  const a=old(q),b=calc(q);
  h.update(JSON.stringify(b));
  for(const [key,i] of [["fajr",0],["isha",5]]){
   const before=error(a[key],ref[i]),after=error(b[key],ref[i]);
   if(before!==null){
    row[key].available++;
    for(let n=0;n<=3;n++){
     row[key].before[n]+=+(before<=n);
     row[key].after[n]+=+(after<=n);
    }
   }
   if(a[key].utcMinute===b[key].utcMinute)continue;
   row.changes.push({date:q.date,key,before,after,shift:b[key].utcMinute-a[key].utcMinute});
   a[key]=b[key];
   if(key==="fajr")a.imsak=b.imsak;
  }
  assert.deepEqual(a,b);
 }
 row.digest=h.digest("hex");
 if(row.pin&&madhab==="standard")assert.equal(row.digest,row.pin);
 rows.push(row);
}
for(const option of [0,1]){
 const group=rows.filter(r=>r.madhab==="standard"&&r.option===option);
 for(const key of ["fajr","isha"]){
  const c=group.flatMap(r=>r.changes.filter(x=>x.key===key).map(x=>[r.id,x.date,x.before,x.after]));
  console.log(option,key,c.length,JSON.stringify(c));
 }
}
write("site/calendar/review/moon119.json",JSON.stringify(rows)+"\n");
