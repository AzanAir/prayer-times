import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import {days,error} from "./moon107-plan.mjs";
import {sets} from "./moon119-samples.mjs";
import {calculatePrayerEvents as old} from "../test-data/private/swarm/moon120/before/index.js";
import {calculatePrayerEvents as calc} from "../dist/index.js";
import assert from "node:assert/strict";
import {hash} from "./moon105-plan.mjs";
const folder="test-data/private/swarm/moon120/";
const extra=JSON.parse(read(folder+"plan.json")).map(r=>{
 const file=folder+r.id+r.year+".html";
 return {...r,file,sha256:hash(read(file)),fresh:true};
});
const rows=[];
for(const r of [...sets,...extra])for(const madhab of ["standard","hanafi"]){
 const {id,latitude,longitude,timezone,city,year,option,days:count,url,sha256}=r;
 const counts=()=>({available:0,before:[0,0,0,0],after:[0,0,0,0]});
 const row={id,latitude,longitude,timezone,city,year,option,days:count,url,sha256,madhab,pin:r.fresh?r.pin:undefined,fajr:counts(),sunrise:counts(),changes:[]};
 const h=createHash("sha256"),previous=createHash("sha256");
 for(const {q,ref} of days(r,madhab)){
  const a=old(q),b=calc(q);
  h.update(JSON.stringify(b));previous.update(JSON.stringify(a));
  const changed=a.sunrise.utcMinute!==b.sunrise.utcMinute;
  if(changed){
   assert.deepEqual({...a,imsak:b.imsak,fajr:b.fajr,sunrise:b.sunrise},b);
   assert.ok(a.sunrise.estimated&&!b.sunrise.estimated);
  }else assert.deepEqual(a,b);
  for(const [key,i] of [["fajr",0],["sunrise",1]]){
   const before=error(a[key],ref[i]),after=error(b[key],ref[i]);
   if(before!==null){
    row[key].available++;
    for(let n=0;n<=3;n++){
     row[key].before[n]+=+(before<=n);
     row[key].after[n]+=+(after<=n);
    }
   }
   if(changed)row.changes.push({date:q.date,key,before,after,shift:b[key].utcMinute-a[key].utcMinute});
  }
 }
 row.digest=h.digest("hex");row.previous=previous.digest("hex");
 if(row.pin&&madhab==="standard")assert.equal(row.digest,row.pin);
 rows.push(row);
}
for(const fresh of [false,true])for(const key of ["fajr","sunrise"]){
 const g=rows.filter(r=>!!r.pin===fresh&&r.madhab==="standard").flatMap(r=>r.changes.filter(x=>x.key===key));
 console.log(fresh,key,g.length,g.filter(x=>x.after===null).length,g.filter(x=>x.after!==null&&x.after<=3).length,g.filter(x=>x.after>=x.before&&x.before!==null));
}
write("site/calendar/review/moon120.json",JSON.stringify(rows)+"\n");
