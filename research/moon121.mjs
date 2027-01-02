import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import {days,error} from "./moon107-plan.mjs";
import {sets} from "./moon119-samples.mjs";
import {calculateCheckedOvernightEvents as old} from "../test-data/private/swarm/moon121/before/index.js";
import {calculateCheckedOvernightEvents as calc} from "../dist/index.js";
import assert from "node:assert/strict";
import {hash} from "./moon105-plan.mjs";
const json=f=>JSON.parse(read(f));
function calendars(n){
 const folder="test-data/private/swarm/moon"+n+"/";
 return json(folder+"plan.json").map(r=>{
  const file=folder+r.id+r.year+".html";
  return {...r,file,sha256:hash(read(file)),fresh:n===121};
 });
}
const run=(fn,q)=>{
 try{return fn(q,false)}catch(e){
  if(!["local_prayer_night_collision","local_prayer_unresolved"].includes(e.message))throw e;
  return null;
 }
};
const rows=[];
for(const r of [...sets,...calendars(120),...calendars(121)]){
 const {id,latitude,longitude,timezone,city,year,option,days:count,url,sha256}=r;
 const row={id,latitude,longitude,timezone,city,year,option,days:count,url,sha256,pin:r.fresh?r.pin:undefined,oldRejected:0,newRejected:0,changes:[]};
 const h=createHash("sha256");
 for(const {q,ref} of days(r,"standard")){
  const a=run(old,q),b=run(calc,q);
  h.update(JSON.stringify(b));
  row.oldRejected+=+!a;
  row.newRejected+=+!b;
  if(JSON.stringify(a)===JSON.stringify(b))continue;
  const type=!b?"rejected":!a?"recovered":"shift";
  const clocks={};
  for(const [j,key] of ["fajr","sunrise","dhuhr","asr","maghrib","isha"].entries()){
   const x=a?.events[key],y=b?.events[key];
   if(x&&y&&x.utcMinute===y.utcMinute)continue;
   clocks[key]=[x?error(x,ref[j]):null,y?error(y,ref[j]):null];
  }
  row.changes.push({date:q.date,type,clocks,merged:b?.imsakAtFajr});
 }
 row.digest=h.digest("hex");
 if(row.pin)assert.equal(row.pin,row.digest);
 rows.push(row);
}
const all=rows.flatMap(r=>r.changes);
for(const type of ["shift","recovered","rejected"]){
 const g=all.filter(c=>c.type===type);
 console.log(type,g.length);
 for(const key of ["fajr","sunrise","dhuhr","asr","maghrib","isha"]){
  const c=g.flatMap(r=>r.clocks[key]?[r.clocks[key]]:[]);
  console.log(key,c.length,c.filter(([x])=>x!==null&&x<=3).length,c.filter(([,y])=>y!==null&&y<=3).length,c.filter(([x,y])=>x!==null&&y!==null&&y>x).length);
 }
}
write("site/calendar/review/moon121.json",JSON.stringify(rows)+"\n");
