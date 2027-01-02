import {readFileSync as read,writeFileSync as write,existsSync} from "node:fs";
import {createHash} from "node:crypto";
import {sets,keys,days,error} from "./moon107-plan.mjs";
import {catalogs,hash} from "./moon105-plan.mjs";
import {calculatePrayerEvents as old} from "../test-data/private/swarm/moon107/before/index.js";
import {calculatePrayerEvents as calc} from "../test-data/private/swarm/moon108/before/index.js";
import assert from "node:assert/strict";
const dir="test-data/private/swarm/moon107/";
const sky=JSON.parse(read(dir+"solar.json"));
for(const line of read(dir+"predictions.txt","utf8").trim().split("\n")){
 const [id,y,m,prediction,url]=line.split(" "),file=dir+id+".html";
 if(!existsSync(file))continue;
 const {latitude,longitude,timezone,city}=catalogs.find(p=>p.id===id);
 sets.push({id,latitude,longitude,timezone,city,year:+y,days:y==="2028"?366:365,option:+m,prediction,url,file,sha256:hash(read(file))});
}
const blank=()=>[0,0,0,0],rows=[];
for(const r of sets)for(const madhab of ["standard","hanafi"]){
 const {id,latitude,longitude,timezone,city,year,option,prediction,url,sha256}=r;
 const row={id,latitude,longitude,timezone,city,year,option,madhab,prediction,url,sha256,days:r.days,changed:0,solar:[0,0,0,0],events:keys.map(key=>({key,available:0,changed:0,missing:0,before:blank(),after:blank(),lost:blank(),worse:0})),issues:[]};
 const h=createHash("sha256"),previous=createHash("sha256");
 for(const {q,ref} of days(r,madhab)){
  row.profile=q.moonsightingProfile;
  const a=old(q),b=calc(q);
  previous.update(JSON.stringify(a));h.update(JSON.stringify(b));
  if(a.sunrise.estimated!==b.sunrise.estimated){
   row.changed++;
   const [rise,set]=sky[id][q.date];
   const diff=rise&&set?Math.max(Math.abs(rise-b.sunrise.utcMinute),Math.abs(set+3-b.maghrib.utcMinute)):null;
   if(diff===null||diff>3)row.issues.push([q.date,"solar",diff]);
   if(diff!==null)for(let k=0;k<4;k++)row.solar[k]+=+(diff<=k);
   assert.ok(a.sunrise.estimated&&!b.maghrib.estimated&&b.asr.estimated);
   assert.equal(b.imsak.utcMinute,b.fajr.utcMinute-10);
  }else assert.deepEqual(a,b);
  for(const [i,key] of keys.entries()){
   const x=error(a[key],ref[i]),y=error(b[key],ref[i]),e=row.events[i];
   const moved=a[key].utcMinute!==b[key].utcMinute;
   if(x===null){e.missing+=+moved;continue}
   e.available++;
   e.changed+=+moved;
   if(y>x){e.worse++;row.issues.push([q.date,key,x,y])}
   for(let k=0;k<4;k++){
    e.before[k]+=+(x<=k);e.after[k]+=+(y<=k);e.lost[k]+=+(x<=k&&y>k);
   }
  }
 }
 row.previous=previous.digest("hex");row.digest=h.digest("hex");
 if(prediction&&madhab==="standard")assert.equal(row.digest,prediction);
 if(row.issues.length)console.log(id,year,madhab,JSON.stringify(row.issues.slice(0,5)));
 rows.push(row);
}
for(const group of [rows.filter(r=>!r.prediction&&r.madhab==="standard"),rows.filter(r=>!r.prediction&&r.madhab==="hanafi"),rows.filter(r=>r.prediction&&r.madhab==="standard")]){
 const sum=f=>group.reduce((n,r)=>n+f(r),0);
 console.log(group.length,sum(r=>r.changed),blank().map((_,k)=>sum(r=>r.solar[k])));
 for(const [i,k] of keys.entries())console.log(k,["changed","missing","worse"].map(j=>sum(r=>r.events[i][j])),[1,3].map(t=>sum(r=>r.events[i].after[t]-r.events[i].before[t])));
}
if(rows.length===92)write("site/calendar/review/moon107.json",JSON.stringify({rows},null,2)+"\n");
