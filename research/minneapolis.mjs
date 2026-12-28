// Pinned offline comparison. The centre's published adhan and its fallback are different samples.
import {readFileSync as read,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {runInNewContext} from "node:vm";
import {join} from "node:path";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
import {oceanYear,londonMonth} from "./isna-schedules.mjs";
const [folder,csv,kingFile,kingSolar,archive]=process.argv.slice(2);
const digest=x=>createHash("sha256").update(x).digest("hex");
const src=name=>read(join(folder,name),"utf8");
const js=src("doaf.js"),data=src("doaf-data.json"),config=src("doafsite.js");
assert.equal(digest(js),"7a363366a2a6620d2b402907146a9db0e0b0085f94ca3cb1c9cc70e195dd6d67");
assert.equal(digest(data),"65f32946b08369ae65644c684322c557e79b27b4eac60e1f833033de658ff46d");
assert.match(config,/lat: 44\.9873, lng: -93\.22888, timeZone: TZ, fajrAngle: 15, ishaAngle: 15, asrFactor: 1/);
assert.match(config,/r\.adhan\[k\]/);
assert.match(src("doaf.html"),/ISNA method, 15° for Fajr and Isha/);
assert.ok(src("doaf.html").includes('"prayerLive":true'));
const api=runInNewContext(js+"\nPrayerTimes",Object.create(null),{timeout:1000,contextCodeGeneration:{strings:false,wasm:false}});
const schedule=JSON.parse(data);
assert.equal(schedule.ok,true);
assert.equal(schedule.days.length,62);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const city=JSON.parse(read(new URL("../../location-catalog/locations.json",import.meta.url))).find(p=>p.id==="SFHX4");
assert.deepEqual([city.latitude,city.longitude,city.timezone],[44.96313,-93.266563,"America/Chicago"]);
const centre={latitude:44.9873,longitude:-93.22888,timezone:city.timezone};
const lines=p=>read(p,"utf8").trim().split(/\r?\n/);
const sun=new Map(lines(csv).map(s=>{const [key,date,a,b]=s.split(",");return [key+date,[+a,+b]]}));
assert.equal(sun.size,792);
const kingSun=new Map(lines(kingSolar).map(s=>{const [d,v]=s.split(",");return [d,+v]}));
const result={},transfer={},december=keys.map(()=>[]);
function testOffset(key,value,target){
 const t=transfer[key]??={n:0,base:[0,0,0,0],shift:[0,0,0,0],loss:[0,0,0,0]};
 t.n++;
 for(let k=0;k<=3;k++){
  const before=Math.abs(value-target)<=k,after=Math.abs(value+3-target)<=k;
  t.base[k]+=+before;t.shift[k]+=+after;t.loss[k]+=+(before&&!after);
 }
}
function score(label,actual,target,physical){
 const r=result[label]??={events:keys.map(()=>[0,0,0,0,0]),histogram:{},within60:0,maxSeconds:0};
 for(let i=0;i<6;i++){
  const diff=actual[i]-target[i];
  assert.ok(Number.isInteger(diff)&&Math.abs(diff)<60);
  r.events[i][0]++;
  for(let k=0;k<=3;k++)r.events[i][k+1]+=+(Math.abs(diff)<=k);
  if(!i)r.histogram[diff]=(r.histogram[diff]??0)+1;
 }
 const seconds=Math.abs(actual[0]-physical)*60;
 r.within60+=+(seconds<=60);
 r.maxSeconds=Math.max(r.maxSeconds,Math.round(seconds*100)/100);
}
function models(p,date){
 const {latitude:lat,longitude:lng,timezone:timeZone}=p;
 const parts=date.split("-").map(Number);
 const local=api.compute(...parts,{lat,lng,timeZone,fajrAngle:15,ishaAngle:15,asrFactor:1});
 const out=calculatePrayerEvents({...p,date,method:"isna"});
 const offset=api.tzOffset(...parts,timeZone)*60;
 const start=Date.parse(date)/60000;
 const ours=keys.map(k=>{
  const v=out[k].utcMinute-start+offset;
  assert.equal(v,Number(out[k].time.slice(0,2))*60+Number(out[k].time.slice(-2)));
  return v;
 });
 return {ours,fallback:keys.map(k=>local[k]),offset};
}
let maxDelta=0;
for(let i=0;i<396;i++){
 const date=new Date(Date.UTC(2026,11,1+i)).toISOString().slice(0,10);
 const {ours,fallback,offset}=models(centre,date);
 const catalog=models(city,date);
 const solar=key=>{
  const [a,b]=sun.get(key+date);
  maxDelta=Math.max(maxDelta,Math.abs(a-b)*60);
  return a+offset;
 };
 const physical=solar("centre"),local=solar(city.id);
 if(i<62){
  const day=schedule.days[i];
  assert.equal(day.date,date);
  const target=keys.map(k=>day.adhan[k]);
  assert.ok(target.every(v=>Number.isInteger(v)&&v>=0&&v<1440));
  if(i<31)target.forEach((v,j)=>december[j].push(v-ours[j]));
  const median=december.map(v=>[...v].sort((a,b)=>a-b)[Math.floor(v.length/2)]);
  if(i>=30)assert.deepEqual(median,[3,0,0,0,1,0]);
  if(i>=31){
   testOffset("january",ours[0],target[0]);
   score("januaryShift",ours.map((v,j)=>v+median[j]),target,physical);
  }
  for(const label of ["published",date.slice(0,7)]){
   score(label+"Centre",ours,target,physical);
   score(label+"Catalog",catalog.ours,target,local);
   score(label+"Fallback",fallback,target,physical);
   score(label+"Adhan",target,ours,physical);
  }
 }else{
  score("futureCentre",ours,fallback,physical);
  score("futureCatalog",catalog.ours,fallback,local);
  score("futureFallback",fallback,ours,physical);
 }
}
for(const line of lines(kingFile)){
 const {date,lat,lon,tz,utc,diff}=JSON.parse(line);
 assert.deepEqual([lat,lon,tz],[44.28452,-76.54206,"America/Toronto"]);
 const {ours,fallback,offset}=models({latitude:lat,longitude:lon,timezone:tz},date);
 const target=utc.map((v,i)=>v+offset-diff[i]);
 assert.deepEqual(ours,utc.map(v=>v+offset));
 const physical=kingSun.get(date)+offset;
 testOffset("kingston",ours[0],target[0]);
 score("kingston",ours,target,physical);
 score("kingstonFallback",fallback,target,physical);
 score("kingstonAdhan",target,ours,physical);
}
for(const year of [2025,2026,2027]){
 const {clocks,digest:hash}=oceanYear(archive,year);
 assert.equal(hash,["403e218d6f9f6105c26e7b0097c86d11c9df7f1bdac98eea6dd0ae8fa3db5267","e5e06767927d5eb09e727c26267420243d82080ad0a5760b6e31dd701dc127cd","42c7dae6f5d13d21e7ced30958439bcfdb9c370d4eeb787dee00127bd242c9cb"][year-2025]);
 for(const [date,target] of clocks)testOffset("ocean",models({latitude:40.03820,longitude:-74.24386,timezone:"America/New_York"},date).ours[0],target);
}
for(const [d,target] of londonMonth(join(archive,"icswo.html"))){
 const o={latitude:42.9317,longitude:-81.19197,timezone:"America/Toronto"};
 testOffset("london",models(o,"2026-12-"+d.padStart(2,"0")).ours[0],target);
}
writeFileSync(new URL("../site/calendar/review/minneapolis.json",import.meta.url),JSON.stringify({maxDelta,keys,transfer,result},null,2)+"\n");
