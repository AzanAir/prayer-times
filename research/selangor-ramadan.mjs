// Extrapolate 2018 settings without extending the historical API.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateJakimZoneEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import zones from "../site/calendar/review/zones.json" with {type:"json"};
const dir="test-data/private/swarm/jakim36/";
const input=readFileSync(dir+"zone1.json");
const digest=createHash("sha256").update(input).digest("hex");
assert.equal(digest,"4bf219d1dfae0e195b41a327724c999be6660e97aa8da60dfb9f8497c4cf9cee");
const rows=JSON.parse(input);
const check=JSON.parse(readFileSync(dir+"physical.json"));
assert.equal(rows.length,29);
const points=[...zones.SGR01.points,[2.63475,101+37/60+35.6/3600]].map(([latitude,longitude])=>({latitude,longitude}));
const clock=s=>Number(s.split(":")[0])*60+Number(s.split(":")[1]);
const archive=readFileSync(dir+"../jakim27/SGR01-2018.json");
assert.equal(createHash("sha256").update(archive).digest("hex"),"3150a8ff61f0ad6ba2f9f9a9a1e61c931979952e856837653bc1876f02b6d86a");
const past=JSON.parse(archive).prayerTime;
const results=[];
for(const n of [3,2]){
 const selected=points.slice(0,n);
 const scores=["imsak20","imsak18","iftar"].map(key=>({key,engine:[0,0,0,0],independent:[0,0,0,0]}));
 for(const [i,[weekday,ramadan,day,imsak,iftar]] of rows.entries()){
  const d=new Date(Date.UTC(2017,4,27+i)),date=d.toISOString().slice(0,10);
  assert.equal(weekday,"AHAD ISNIN SELASA RABU KHAMIS JUMAAT SABTU".split(" ")[d.getUTCDay()]);
  assert.equal(i?Number(ramadan.replaceAll("*","")):1,i+1);
  assert.equal(Number(day.match(/\d+/)[0]),d.getUTCDate());
  const current=calculateJakimZoneEvents({date,points:selected});
  const old=Math.max(...selected.map(p=>Math.ceil(Math.floor(new SolarTime(d,p).hourAngle(-20,false)*3600)/60)+480));
  const engine=[old-10,clock(current.fajr.time)-10,clock(current.maghrib.time)];
  for(const [j,score] of scores.entries()){
   const ref=j===2?clock(iftar)+720:clock(imsak);
   const independent=Math.max(...check[date][j].slice(0,n))-(j===2?0:10);
   assert.ok(Math.abs(engine[j]-independent)<=1);
   for(let t=0;t<=3;t++){
    score.engine[t]+=+(Math.abs(engine[j]-ref)<=t);
    score.independent[t]+=+(Math.abs(independent-ref)<=t);
   }
  }
 }
 const control=[0,0,0,0];
 for(const [i,row] of past.entries()){
  const d=new Date(Date.UTC(2018,0,i+1));
  if(d<Date.UTC(2018,4,27)||d>Date.UTC(2018,5,24))continue;
  assert.equal(row.date,String(d.getUTCDate()).padStart(2,"0")+"-"+(d.getUTCMonth()===4?"Mei":"Jun")+"-2018");
  assert.equal(clock(row.fajr)-clock(row.imsak),10);
  const start=Math.max(...selected.map(p=>Math.ceil(Math.floor(new SolarTime(d,p).hourAngle(-20,false)*3600)/60)+480));
  for(let t=0;t<=3;t++)control[t]+=+(Math.abs(start-10-clock(row.imsak))<=t);
 }
 results.push({points:n,scores,control});
}
const out={zone:"SGR01",start:"2017-05-27",end:"2017-06-24",days:rows.length,digest,results};
console.log(JSON.stringify(out));
writeFileSync("site/calendar/review/selangor-ramadan.json",JSON.stringify(out,null,2)+"\n");
