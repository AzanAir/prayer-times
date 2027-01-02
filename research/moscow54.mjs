// Extrapolations stay outside the library, including the independent 2022 Moscow poster.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents,calculateMoscowTimetableTrial} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const point={latitude:55.741469,longitude:37.615561};
const input={...point,method:"russia",timezone:"Europe/Moscow"};
function minute(s){
  assert.match(s,/^(?:[01]?\d|2[0-3]):[0-5]\d$/);
  return parseInt(s)*60+Number(s.slice(-2));
}
const clocks=x=>keys.map(k=>minute(x[k].time)+x[k].dayOffset*1440);
const ordinary=date=>clocks(calculatePrayerEvents({...input,date}));
function recent(date,version){
  const sun=new SolarTime(new Date(date),point);
  const mid=(sun.solar.declination+sun.nextSolar.declination)/2;
  const am=version===25?sun.solar.declination:mid, pm=version===25?mid:sun.nextSolar.declination;
  const rad=Math.PI/180,lat=point.latitude*rad;
  const arc=(dec,alt)=>{
    const d=dec*rad;
    const c=(Math.sin(alt*rad)-Math.sin(lat)*Math.sin(d))/(Math.cos(lat)*Math.cos(d));
    return Math.acos(Math.min(1,Math.max(-1,c)))*4/rad;
  };
  const n=sun.transit*60+180,r=arc(am,-50/60),s=arc(pm,-50/60);
  const day=md=>(Date.parse(date)-Date.parse(date.slice(0,5)+md))/86400000;
  const p=version===25?Math.min(day("05-02"),-day("07-30"))/30:Math.floor(Math.min(day("04-26"),-day("08-05"))/3)/12;
  const f=.25+.05*Math.max(0,Math.min(p,1));
  return [n-Math.min(arc(am,-18),r+.30*(1440-2*r)),n-r-5,n+5,ordinary(date)[3],n+s+5,n+Math.min(arc(pm,-15),s+f*(1440-2*s))].map(Math.round);
}
function old(date){
 const year=date.slice(0,4);
 const [dawn,rise,noon,asr,set,dusk]=ordinary(date);
 const days=(Date.parse(date)-Date.parse(year+"-04-24"))/86400000;
 const a=ordinary(year+"-04-24")[0];
 const b=clocks(calculatePrayerEvents({...input,date:year+"-04-26",highLatitude:"half"}))[5];
 return [days<0?dawn:Math.min(a-days,rise-120),rise,noon+1,asr,set,days<2?dusk+1:Math.max(b+days-1,set+120)];
}
function day107(date){
 const anchor=new Date(Date.UTC(+date.slice(0,4),0,107)).toISOString().slice(0,10);
 const days=(Date.parse(date)-Date.parse(anchor))/86400000;
 const r=recent(date,25);
 return days<0?r[0]:Math.min(recent(anchor,25)[0]-days,r[1]-115);
}
const dateAt=(origin,i)=>new Date(Date.parse(origin)+i*86400000).toISOString().slice(0,10);
for(const [start,count,rule] of [["2020-04-24",30,old],["2021-04-13",30,old],["2025-01-01",365,d=>recent(d,25)],["2026-01-01",365,d=>recent(d,26)]]){
 for(let i=0;i<count;i++){
  const date=dateAt(start,i);
  assert.deepEqual(rule(date),clocks(calculateMoscowTimetableTrial({date})));
 }
}
// All hypotheses are frozen before the poster transcription is opened.
const forecast=Array.from({length:32},(_,i)=>{
 const date=dateAt("2022-04-01",i);
 return {date,ordinary:ordinary(date),old:old(date),v25:recent(date,25),v26:recent(date,26),day107:[day107(date)]};
});
const digests={};
function read(path){
 const b=readFileSync(path);
 digests[path.split("/").pop()]=createHash("sha256").update(b).digest("hex");
 return b;
}
read("research/russia51.mjs");
assert.equal(digests["russia51.mjs"],"b7a1f8cacd80887ab7e810c1521d790ddbb4422919f127e247439003d4893f89");
const dir="test-data/private/swarm/moscow54/";
read(dir+"poster22.jpg");
assert.equal(digests["poster22.jpg"],"b711fba78bd1c4a22e12bb643700d86d9229a7831ac9302e692ebc811ad36a4b");
const post=read(dir+"third.html").toString().split('data-post="DUM_RF/128"')[1].split('data-post="')[0];
assert(post.includes('datetime="2022-04-01')&&post.includes("Москве и Московской области"));
const values=read(dir+"ru22.txt").toString().trim().split(/\r?\n/).map(line=>line.split(" ").map(s=>minute(s.slice(0,2)+":"+s.slice(2))));
assert.equal(values.length,32);
assert(values.every(r=>r.length===6&&r.every((t,i)=>!i||t>r[i-1])));
function scores(a,b){
 const groups={days:b-a};
 for(const m of ["ordinary","old","v25","v26","day107"]){
  const delta=forecast.slice(a,b).map((r,i)=>r[m].map((val,k)=>Math.abs(val-values[a+i][k])));
  const count=t=>delta[0].map((_,k)=>delta.filter(d=>d[k]<=t).length);
  groups[m]={within1:count(1),within3:count(3),maxFajr:Math.max(...delta.map(r=>r[0]))};
 }
 return groups;
}
const groups={all:scores(0,32),fasting:scores(1,31),through107:scores(0,17),after107:scores(17,32)};
const result={keys,digests,source:"https://t.me/DUM_RF/128",groups};
console.log(JSON.stringify(groups));
writeFileSync("site/calendar/review/moscow54.json",JSON.stringify(result,null,2)+"\n");
