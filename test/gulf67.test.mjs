import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";

const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
test("Bahrain's pre-1443 Isha interval does not certify Gulf Fajr",()=>{
 const {eligible,point,keys,digest,engine,samples}=read("gulf67");
 assert.equal(eligible,false);
 assert.equal(digest,"34493e4ef10a8f3a08e99669340eca4fb2bff1146cb86c6e44b94032da1b465c");
 const reference=read("gulf48");
 const location=reference.sites.find(s=>s.id==="WBTPP");
 for(const [k,v] of Object.entries(point)) assert.equal(v,location[k]);
 assert.deepEqual(keys,reference.keys);
 assert.deepEqual(samples.map(s=>[s.start,s.days]),[["2020-04-24",30],["2021-01-14",15]]);
 const predictions=[];
 let incompatible=0;
 for(const {start,days,hits,fajr18,fajrDelta,spanDelta} of samples){
  assert.deepEqual(hits[0],[0,0,0,0]);
  for(const counts of [...hits.slice(1),fajr18]) assert.deepEqual(counts.slice(1),[days,days,days]);
  for(const hist of [fajrDelta,spanDelta]) assert.equal(Object.values(hist).reduce((a,b)=>a+b),days);
  assert.ok(Object.keys(fajrDelta).every(d=>+d<=-6&&+d>=-9));
  for(const [delta,n] of Object.entries(spanDelta)) if(+delta>6) incompatible+=n;
  for(let i=0;i<days;i++){
   const date=new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10);
   const {latitude,longitude,timezone}=point;
   const calc=method=>calculatePrayerEvents({latitude,longitude,timezone,date,method});
   const clock=e=>e.utcMinute-Date.parse(date)/60000+180;
   const gulf=calc("gulf"),control=calc("qatar");
   assert.equal(gulf.isha.utcMinute-gulf.maghrib.utcMinute,90);
   assert.ok(gulf.fajr.utcMinute<control.fajr.utcMinute);
   predictions.push([date,keys.map(k=>clock(gulf[k])),clock(control.fajr)]);
  }
 }
 assert.equal(incompatible,42);
 assert.equal(createHash("sha256").update(JSON.stringify(predictions)+"\n").digest("hex"),engine);
});
