import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import {days,error} from "./moon107-plan.mjs";
import {catalogs,hash} from "./moon105-plan.mjs";
import {minute} from "./moonsighting-calendar.mjs";
import {calculatePrayerEvents as old} from "../test-data/private/swarm/moon108/before/index.js";
import {calculatePrayerEvents as calc} from "../test-data/private/swarm/moon118/before/index.js";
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
const sky=json("test-data/private/swarm/moon104/sweep.json"),mid=json(dir+"midnight.json");
const rows=[],ledger=[],trials=[];
for(const r of sets)for(const madhab of ["standard","hanafi"]){
 const {id,latitude,longitude,timezone,city,year,option,pin,url,sha256}=r;
 const row={id,latitude,longitude,timezone,city,year,option,madhab,pin,url,sha256,days:r.days,changes:[]};
 const trial={id,year,available:0,base:0,seventh:0,lost:0,gained:0};
 const h=createHash("sha256"),previous=createHash("sha256");
 const all=[...days(r,madhab)];
 for(const [i,{q,ref}] of all.entries()){
  row.profile=q.moonsightingProfile;
  const a=old(q),b=calc(q);
  previous.update(JSON.stringify(a));h.update(JSON.stringify(b));
  if(!option&&madhab==="standard"&&mid[id]&&ref[5]!=="-----"&&ref[1]!=="-----"&&ref[4]!=="-----"){
   const set=minute(ref[4])+(minute(ref[4])<minute(ref[2])?1440:0)-3;
   const candidate=set+Math.round((1440+minute(ref[1])-set)/7);
   const hit=Math.abs((candidate-minute(ref[5])+2160)%1440-720)<=3;
   const match=error(a.isha,ref[5])<=3;
   trial.available++;trial.base+=+match;trial.seventh+=+hit;trial.lost+=+(match&&!hit);trial.gained+=+(hit&&!match);
  }
  if(!option&&madhab==="standard"&&mid[id]&&error(a.isha,ref[5])>3){
   const [low,angle]=mid[id][q.date];
   const offset=minute(a.dhuhr.time)+Date.parse(q.date)/60000-a.dhuhr.utcMinute;
   const wall=t=>minute(t)+(minute(t)<minute(a.dhuhr.time)?1440:0)+Date.parse(q.date)/60000-offset;
   const printed=wall(ref[5]);
   const tomorrow=all[i+1];
   const morning=calc(tomorrow.q);
   const tomorrowOffset=minute(morning.dhuhr.time)+Date.parse(tomorrow.q.date)/60000-morning.dhuhr.utcMinute;
   assert.equal(tomorrowOffset,offset);
   const gap=tomorrow.ref[0]==="-----"?null:minute(tomorrow.ref[0])+1440+Date.parse(q.date)/60000-offset-printed;
   // This is a diagnostic on printed clocks only, not a local astronomical rule.
   const seventh=ref[4]==="-----"||ref[1]==="-----"?null:wall(ref[4])-3+Math.round((1440+minute(ref[1])+Date.parse(q.date)/60000-offset-(wall(ref[4])-3))/7);
   ledger.push({id,date:q.date,holdout:!!pin,old:a.isha.utcMinute-printed,now:b.isha.utcMinute-printed,
    midnight:low-printed,angle:angle===null?null:angle-printed,seventh:seventh===null?null:seventh-printed,
    printedGap:gap,engineGap:morning.fajr.utcMinute-b.isha.utcMinute});
  }
  if(a.isha.estimated===b.isha.estimated&&a.fajr.estimated===b.fajr.estimated){assert.deepEqual(a,b);continue}
  const dawn=!b.fajr.estimated,key=dawn?"fajr":"isha",clock=ref[dawn?0:5];
  assert.deepEqual(dawn?{...a,imsak:b.imsak,fajr:b.fajr}:{...a,isha:b.isha},b);
  const target=sky[id][q.date]?.[dawn?0:1];
  assert.ok(target);
  row.changes.push({date:q.date,key,before:error(a[key],clock),after:error(b[key],clock),solar:b[key].utcMinute-target});
 }
 row.previous=previous.digest("hex");row.digest=h.digest("hex");
 if(pin&&madhab==="standard")assert.equal(pin,row.digest);
 rows.push(row);
 if(trial.available)trials.push(trial);
}
console.log("issues",rows.flatMap(r=>r.changes.filter(x=>x.after===null||x.after>1||x.after>x.before||Math.abs(x.solar)>1).map(x=>[r.id,r.option,x])));
for(const holdout of [false,true]){
 const z=ledger.filter(x=>x.holdout===holdout);
 console.log(holdout,z.length,z.filter(x=>x.printedGap!==null&&x.printedGap<=0).length,z.filter(x=>x.engineGap<=0).length);
 for(const key of ["now","midnight","angle","seventh"])console.log(key,z.filter(x=>x[key]!=null&&Math.abs(x[key])<=3).length);
}
write("site/calendar/review/moon108.json",JSON.stringify({rows,ledger,trials},null,2)+"\n");
