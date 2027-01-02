import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {samples,hash,forecasts,clocks,catalogs,diff} from "./moon105-plan.mjs";
import {explainPrayerEvents} from "../test-data/private/swarm/moon106/before/index.js";
const dir="test-data/private/swarm/moon105/";
const independent=JSON.parse(read(dir+"independent.json"));
for(const line of read(dir+"candidate.txt","utf8").trim().split("\n")){
 const [id,y,m,pin,url]=line.split(" ");
 const {latitude,longitude,timezone,city}=catalogs.find(p=>p.id===id);
 const year=+y,option=+m,days=year===2028?366:365;
 const file=dir+id+"-"+m+".html";
 samples.push({id,latitude,longitude,timezone,city,year,option,days,file,url,sha256:hash(read(file)),prediction:pin,profiles:option?["white-standard","method-1"]:["general-standard","method-0"]});
}
const blank=()=>[0,0,0,0];
const first=JSON.parse(read("site/calendar/review/moon105-first.json")).rows;
const rows=[];
for(const r of samples){
 const data=clocks(r);
 for(const [j,madhab] of ["standard","hanafi"].entries()){
  const {id,city,latitude,longitude,timezone,year,days,option,url,sha256}=r;
  const row={id,city,latitude,longitude,timezone,year,days,option,url,sha256,madhab,profile:r.profiles[j],holdout:!!r.prediction,
   available:0,changed:0,missing:0,base:blank(),now:blank(),loss:blank(),changedHits:blank(),solar:blank(),worse:[],unprotected:[],peak:0};
  const digest=createHash("sha256"),previous=createHash("sha256");
  for(const [i,{input,a,p,delta,eligible}] of forecasts(r,madhab).entries()){
   const {date}=input;
   assert.equal(data[i][0].replace(/\s+/g," "),new Date(date).toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
   const {events:b,details}=explainPrayerEvents(input);
   previous.update(JSON.stringify(a));digest.update(JSON.stringify(b));
   const moved=b.fajr.utcMinute!==a.fajr.utcMinute;
   if(moved){
    assert.deepEqual({...a,imsak:b.imsak,fajr:b.fajr},b);
    assert.ok(eligible&&Math.abs(delta)>1&&b.sunrise.utcMinute-b.fajr.utcMinute>=5);
    assert.deepEqual(p.fajr,b.fajr);
    assert.equal(b.imsak.utcMinute,b.fajr.utcMinute-10);
    assert.ok(details.fajr.twilightLimited&&!details.fajr.polarSubstitution);
    row.changed++;row.peak=Math.max(row.peak,Math.abs(delta));
    const [set,rise]=independent[id][date];
    if(!set||!rise)console.log("missing horizon",id,date);
    else{
     const offset=Math.abs(Math.round(rise-(rise-set)/7)-b.fajr.utcMinute);
     if(offset>1)console.log("solar",id,date,offset);
     for(let k=offset;k<4;k++)row.solar[k]++;
    }
   }else assert.deepEqual(a,b);
   const ref=data[i][1];
   if(ref==="-----"){row.missing+=+moved;continue}
   row.available++;
   const x=Math.abs(diff(a,ref)),y=Math.abs(diff(b,ref));
   if(y>x)row.worse.push({date,x,y});
   if(eligible&&Math.abs(delta)>1&&Math.abs(diff(p,ref))>x)row.unprotected.push(date);
   for(let k=0;k<4;k++){
    row.base[k]+=+(x<=k);row.now[k]+=+(y<=k);row.loss[k]+=+(x<=k&&y>k);
    row.changedHits[k]+=+(moved&&y<=k);
   }
  }
  row.digest=digest.digest("hex");row.previous=previous.digest("hex");
  if(r.digests)assert.equal(row.previous,r.digests[j]);
  const original=first.find(v=>v.id===r.id&&v.profile===r.profiles[j]);
  assert.equal(original.previous,row.previous);assert.equal(original.sha256,row.sha256);
  if(!j&&r.prediction)assert.equal(original.digest,r.prediction);
  if(!j||row.worse.length)console.log(id,option,madhab,row.changed,row.changedHits[1],row.changedHits[3],row.missing,row.loss,row.worse);
  rows.push(row);
 }
}
writeFileSync("site/calendar/review/moon105.json",JSON.stringify({rows},null,2)+"\n");
