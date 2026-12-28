// Retrospective printed-column predictions only. Never return PrayerEvents here.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarCoordinates from "../dist/vendor/adhan/SolarCoordinates.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents,calculateKingstonTimetableTrial} from "../dist/index.js";
const [dir,file,extra=dir]=process.argv.slice(2);
const point={latitude:44.28452,longitude:-76.54206};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=name=>readFileSync(name,"utf8");
const table=(path,hash)=>{
 const text=read(path);
 if(hash)assert.equal(createHash("sha256").update(text).digest("hex"),hash);
 return text.trim().split(/\r?\n/).map(x=>x.split(","));
};
const minute=v=>parseInt(v)*60+Number(v.slice(-2));
const observations=new Map();
const sheets=new Map();
const control=new Set();
const tz=new Intl.DateTimeFormat("en-GB",{timeZone:"America/Toronto",hour:"2-digit",hourCycle:"h23"});
function sheet(date,target){
 const key=date.slice(0,7);
 if(!sheets.has(key))sheets.set(key,[]);
 sheets.get(key).push({date,target});
}
function add(date,value){
 assert.ok(!observations.has(date),date);
 observations.set(date,value);
}
for(const name of ["kingston","kingston-extra","kingston-control","kingston-hold"]){
 for(const [date,t] of table(dir+"/"+name+".csv"))add(date,minute(t));
}
for(const line of read(file).trim().split("\n")){
 const r=JSON.parse(line);
 assert.deepEqual([r.lat,r.lon],[point.latitude,point.longitude]);
 sheet(r.date,r.utc.map((v,i)=>v-r.diff[i]));
 add(r.date,{utc:r.utc[0]-r.diff[0]});
}
assert.equal(observations.size,853);
const groups=new Map();
const score=([n,x,w],d)=>[n+1,x+ +(d===0),w+ +(Math.abs(d)<=1)];
const empty=()=>keys.map(()=>[0,0,0]);
const timestamps=date=>new Date(Date.parse(date)).toISOString().slice(0,10);
const toDate=(date,delta)=>new Date(Date.parse(date)+delta*86400000).toISOString().slice(0,10);
const location={...point,method:"isna",timezone:"America/Toronto"};
const monthly=new Map();
const clash=[];
function compare(rows,kind){
 for(const [date,week,...cells] of rows){
  assert.equal(timestamps(date),date);
  assert.equal(new Date(date).toUTCString().slice(0,3),week);
  assert.equal(cells.length,6);
  const target=cells.map((s,i)=>{
   assert.match(s,/^(?:[1-9]|1[012]):[0-5]\d$/);
   return minute(s)%720+(i>=2&&!(i===2&&s.startsWith("11:"))?720:0);
  });
  assert.ok(target.every((v,i)=>!i||v>target[i-1]));
  if(!(kind==="ramadan"&&monthly.has(date))){
   const west=(12-Number(tz.format(new Date(date+"T12:00Z"))))*60;
   assert.ok([240,300].includes(west));
   sheet(date,target.map(v=>v+west));
  }
  if(kind==="extra")control.add(date.slice(0,7));
  if(kind==="april"||kind==="extra"){
   assert.equal(observations.get(date),target[0]);
   continue;
  }
  const id=kind==="ramadan"?"ramadan":date.slice(5,7);
  if(!groups.has(id))groups.set(id,{id,days:0,events:empty(),prior:empty(),exceptions:[]});
  const group=groups.get(id);
  group.days++;
  if(kind==="months")monthly.set(date,target);
  if(kind==="ramadan"&&monthly.has(date)){
   clash.push({date,delta:target.map((v,i)=>v-monthly.get(date)[i]),equalsPrevious:monthly.has(toDate(date,-1))&&target.every((v,i)=>v===monthly.get(toDate(date,-1))[i])});
  }else add(date,target[0]);
  for(const [field,lag] of [["events",0],["prior",-1]]){
   const calc=calculatePrayerEvents({...location,date:toDate(date,lag)});
   keys.forEach((k,i)=>{
    const d=minute(calc[k].time)-target[i];
    group[field][i]=score(group[field][i],d);
    if(!lag&&Math.abs(d)>1)group.exceptions.push([date,k,d]);
   });
  }
 }
}
compare(table(extra+"/months.csv","d688de7151d60579e08bc98e8bd6fd3945ba5543a2c5601054ba2363b6bd4f6f"),"months");
compare(table(dir+"/king22.csv","7220bd46f57577746c7e166d32c2a629ebf48be66ebd493bb55166a8e506bb9e"),"months");
compare(table(extra+"/ramadan.csv","81f8ccc5c2fd8d7227e4f4e4575f11fda5354a3b5976e41bfe7f1b2bbd65ef38"),"ramadan");
compare(table(extra+"/april.csv","e8220a52d927ea1d1501fcaf4d9a8b60428aa4ac7697b64f07d47eb9dbfb7834"),"april");
compare(table(extra+"/extra.csv","0d9bb8b8d9e97b5d5b7bf94992ae0b41225160edab05ecc0abf677bef20641ea"),"extra");
const hold=new Set();
for(const [filename,hash] of [
 ["hold","3b1961f6656883f2a6533420314a52b1a80b2215817e4c57db65e4af96542bd1"],
 ["seasons","552318a38532eb8b003ffb57d9d51fcf6344cdc0328a4fdd908f045722ff3436"]
])
for(const [date,week,fajr,sunrise,maghrib] of table(extra+"/"+filename+".csv",hash)){
 assert.equal(new Date(date).toUTCString().slice(0,3),week);
 assert.equal(observations.get(date),minute(fajr));
 const west=(12-Number(tz.format(new Date(date+"T12:00Z"))))*60;
 if(filename==="hold")hold.add(date.slice(0,7));
 sheet(date,[minute(fajr)+west,minute(sunrise)+west,null,null,minute(maghrib)+720+west,null]);
}
assert.equal(observations.size,973);
assert.equal(clash.length,2);
const annual={};
const physical=new Map();
for(const [date,value] of [...table(dir+"/j22.csv"),...table(dir+"/kingston-jpl.csv")]){
 assert.ok(!physical.has(date));
 physical.set(date,Number(value));
 const year=date.slice(0,4);
 const r=annual[year]??={year,checked:0,days:0,raw:[0,0,0],previous:[0,0,0],candidate:[0,0,0],loss:0,exactLoss:0,changed:0,over:0,peak:0,misses:[]};
 const start=Date.parse(date);
 const event=calculatePrayerEvents({...location,date}).fajr;
 const b=event.utcMinute-start/60000;
 const west=b-minute(event.time);
 const shift=year==="2025"&&west===240?86400000:0;
 const source=new SolarTime(new Date(start-shift),point);
 const reflected=60*(2*source.transit-source.hourAngle(-15,true));
 const dawn=new SolarTime(new Date(start),point).hourAngle(-15,false)*60;
 const nearest=Math.round(reflected);
 const prev=nearest===b-1?b:Math.max(Math.ceil(dawn-1),Math.min(Math.floor(dawn+1),nearest));
 const dual=year==="2022"?prev:calculateKingstonTimetableTrial({date,guard:"dual"}).fajr.utcMinute-start/60000;
 const prior=Math.max(prev,Math.min(b+2,nearest));
 // Use the declination at the following local midnight with transit held fixed.
 const midnight=2440587.5+(start-shift)/86400000+1+west/1440;
 const delta=new SolarCoordinates(midnight).declination*Math.PI/180;
 const phi=point.latitude*Math.PI/180;
 const angle=Math.acos((Math.sin(-Math.PI/12)-Math.sin(phi)*Math.sin(delta))/(Math.cos(phi)*Math.cos(delta)))*720/Math.PI;
 const corroborated=Math.min(Math.ceil(reflected),Math.round(60*source.transit-angle));
 const candidate=Math.max(prior,Math.min(dual+1,corroborated));
 assert.ok(candidate>=prior&&candidate<=b+2);
 const seconds=Math.round(Math.abs(candidate-Number(value))*60000)/1000;
 r.checked++;
 r.peak=Math.max(r.peak,seconds);
 const obs=observations.get(date);
 if(obs===undefined)continue;
 const target=obs.utc??(obs+west);
 r.days++;
 r.changed+=+(candidate!==prior);
 r.over+=+(seconds>60);
 for(const [key,v] of [["raw",b],["previous",prior],["candidate",candidate]])r[key]=score(r[key],v-target);
 const options=[b,prev,dual,prior];
 r.loss+=+(Math.abs(candidate-target)>1&&options.some(v=>Math.abs(v-target)<=1));
 r.exactLoss+=+(candidate!==target&&options.includes(target));
 if(Math.abs(candidate-target)>1)r.misses.push([date,candidate-target]);
}
// Determine the source day from the first seven sunrise and Maghrib columns
// only. Times here are UTC minutes relative to midnight, including late Isha.
const limits=[60,90,120].map(seconds=>({seconds,within:0,loss:0,exactLoss:0,over:0}));
const bounds={limits,days:0,outside:0,impossible:0,forcedOutside:0,example:null};
const weeks=[];
for(const [id,rows] of [...sheets].sort()){
 assert.equal(rows.length,new Date(Date.UTC(+id.slice(0,4),+id.slice(-2),0)).getUTCDate());
 const errors=[0,0],split=[[0,0],[0,0]],votes=[0,0];
 for(const [j,{date,target}] of rows.entries()){
  assert.equal(date,id+"-"+String(j+1).padStart(2,"0"));
  if(j>=7)continue;
  const daily=[0,0];
  for(const lag of [0,1]){
   const day=toDate(date,-lag);
   const v=calculatePrayerEvents({...location,date:day});
   for(const i of [1,4]){
    const diff=Math.abs(v[keys[i]].utcMinute-Date.parse(day)/60000-target[i]);
    split[lag][i===1?0:1]+=diff;
    errors[lag]+=diff;
    daily[lag]+=diff;
   }
  }
  if(daily[0]!==daily[1])votes[Number(daily[1]<daily[0])]++;
 }
 const lag=Number(errors[1]<errors[0]);
 const strict=Number(split[1].every((v,i)=>v<split[0][i]));
 const result={id,over:0,peak:0,strict,repeat:[],transition:[0,0,0],transitionLoss:0,transitionExactLoss:0,hold:hold.has(id),extra:control.has(id),split,votes,errors,lag,days:rows.length-7,raw:[0,0,0],same:[0,0,0],pred:[0,0,0],both:[0,0,0],bothLoss:0,bothExactLoss:0,loss:0,exactLoss:0};
 let sourceLag=strict;
 for(const [j,{date,target}] of rows.entries()){
  if(j<7)continue;
  const previous=rows[j-1];
  if(tz.format(new Date(date+"T12:00Z"))!==tz.format(new Date(previous.date+"T12:00Z"))&&
      [1,4].every(i=>target[i]===previous.target[i])){
   result.repeat.push(date);
   sourceLag=1;
  }
  const start=Date.parse(date);
  const raw=calculatePrayerEvents({...location,date}).fajr.utcMinute-start/60000;
  function reflect(offset){
   const solar=new SolarTime(new Date(start-offset*86400000),point);
   return Math.ceil(60*(2*solar.transit-solar.hourAngle(-15,true)));
  }
  const same=reflect(0),pred=reflect(lag),both=reflect(strict),transition=reflect(sourceLag);
  for(const [key,v] of [["raw",raw],["same",same],["pred",pred],["both",both],["transition",transition]])result[key]=score(result[key],v-target[0]);
  const deviation=Math.round(Math.abs(transition-physical.get(date))*60000)/1000;
  assert.ok(Number.isFinite(deviation));
  const crossing=physical.get(date);
  const impossible=Math.max(Math.ceil(crossing-1),target[0]-1)>Math.min(Math.floor(crossing+1),target[0]+1);
  for(const row of limits){
   const radius=row.seconds/60;
   const v=Math.max(Math.ceil(crossing-radius),Math.min(Math.floor(crossing+radius),transition));
   const ok=Math.abs(v-target[0])<=1;
   row.within+=+ok;
   row.loss+=+(!ok&&Math.abs(raw-target[0])<=1);
   row.exactLoss+=+(raw===target[0]&&v!==raw);
   row.over+=+(Math.abs(v-crossing)>1);
  }
  bounds.days++;
  bounds.outside+=+(deviation>60);
  bounds.impossible+=+impossible;
  bounds.forcedOutside+=+(impossible&&deviation>60);
  if(date==="2026-07-27")bounds.example={date,crossing,raw,transition,printed:target[0]};
  result.over+=+(deviation>60);
  result.peak=Math.max(result.peak,deviation);
  result.transitionLoss+=+(Math.abs(raw-target[0])<=1&&Math.abs(transition-target[0])>1);
  result.transitionExactLoss+=+(raw===target[0]&&transition!==target[0]);
  result.bothLoss+=+(Math.abs(raw-target[0])<=1&&Math.abs(both-target[0])>1);
  result.bothExactLoss+=+(raw===target[0]&&both!==target[0]);
  result.loss+=+(Math.abs(raw-target[0])<=1&&Math.abs(pred-target[0])>1);
  result.exactLoss+=+(raw===target[0]&&pred!==target[0]);
 }
 weeks.push(result);
}
assert.equal(weeks.length,32);
const data={bounds,weeks,annual:Object.values(annual),sheets:[...groups.values()],clash};
console.table(data.annual.map(({misses,...r})=>r));
console.log(clash);
writeFileSync(new URL("../site/calendar/review/kingston-columns.json",import.meta.url),JSON.stringify(data,null,2)+"\n");

export {sheets};
