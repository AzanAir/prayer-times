import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import {days,error} from "./moon107-plan.mjs";
import {catalogs,hash} from "./moon105-plan.mjs";
import {calculatePrayerEvents as old} from "../test-data/private/swarm/moon118/before/index.js";
import {calculatePrayerEvents as calc} from "../test-data/private/swarm/moon119/before/index.js";
import assert from "node:assert/strict";
const dir="test-data/private/swarm/moon108/";
const json=f=>JSON.parse(read(f));
const sets=json("site/calendar/review/moon107.json").rows.filter(r=>r.madhab==="standard");
const paths=json("site/calendar/review/moon106.json").rows;
for(const r of sets){
 const prior=paths.find(p=>p.sha256===r.sha256);
 r.file="test-data/private/swarm/moon"+(r.prediction?"107/"+r.id:prior.focus?"106/"+r.id+"-"+r.year+(r.option?"-white":""):["7QE3N","RXJ9F"].includes(r.id)?"104/"+r.id+"-"+r.option:(85+r.option)+"/"+r.id)+".html";
 if(!r.prediction&&!prior.focus&&!["7QE3N","RXJ9F"].includes(r.id)&&["3EBFT","ETBMX","C8R66","39R3H"].includes(r.id))r.file="test-data/private/swarm/moon105/"+r.id+"-"+r.option+".html";
}
for(const line of read(dir+"predictions.txt","utf8").trim().split("\n")){
 const [id,y,m,pin,url]=line.split(" "),file=dir+id+".html";
 const {latitude,longitude,timezone,city}=catalogs.find(p=>p.id===id);
 sets.push({id,latitude,longitude,timezone,city,year:+y,days:y==="2028"?366:365,option:+m,pin,url,file,sha256:hash(read(file))});
}
const extra="test-data/private/swarm/moon118/";
for(const point of json(extra+"plan.json")){
 const file=extra+point.id+point.year+".html";
 sets.push({...point,file,sha256:hash(read(file)),additional:true});
}
const rows=[];
for(const r of sets)for(const madhab of ["standard","hanafi"]){
 const {id,latitude,longitude,timezone,city,year,option,days:count,url,sha256}=r;
 const counts=()=>({available:0,before:[0,0,0,0],after:[0,0,0,0]});
 const row={id,latitude,longitude,timezone,city,year,option,days:count,url,sha256,madhab,pin:r.additional?r.pin:undefined,fajr:counts(),isha:counts(),changes:[]};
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
write("site/calendar/review/moon118.json",JSON.stringify(rows)+"\n");
