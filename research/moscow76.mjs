import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculateMoscowTimetableTrial,calculatePrayerEvents} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const point={latitude:55.741469,longitude:37.615561};
const input={...point,method:"russia",timezone:"Europe/Moscow"};
const hash=b=>createHash("sha256").update(b).digest("hex");
function solar(date,modern){
 const sun=new SolarTime(new Date(date),point);
 const rad=Math.PI/180,lat=point.latitude*rad;
 function arc(deg,alt){
  const dec=deg*rad;
  return Math.acos(Math.min(1,Math.max(-1,
   (Math.sin(alt*rad)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec))
  )))*4/rad;
 }
 const noon=sun.transit*60+180,a=sun.solar.declination,b=sun.nextSolar.declination,am=modern?(a+b)/2:a,pm=modern?b:(a+b)/2;
 const rise=Math.round(noon-arc(am,-50/60))-5;
 const set=Math.round(noon+arc(pm,-50/60))+5;
 return {isha:Math.round(noon+arc(pm,-15)),rise,set,noon:Math.round(noon)+5,dawn:Math.round(noon-arc(am,-18))};
}
const months=["2023-10","2023-11","2024-10","2024-11"];
function project(month){
 return Array.from({length:month.endsWith("10")?31:30},(_,j)=>{
  const date=month+"-"+String(j+1).padStart(2,"0");
  const e=calculatePrayerEvents({...input,date});
  const base=keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180);
  const {rise,set,noon,dawn,isha}=solar(date,false);
  const september=[dawn,rise,noon,base[3],set,base[5]];
  const january=[dawn,rise,noon,base[3],set,isha];
  return {date,base,september,january};
 });
}
const predictions=months.map(project);
console.log(hash(JSON.stringify(predictions)));
assert.equal(hash(JSON.stringify(predictions)),"e449e39a262aeb7858adb564dd91110e3be85ceaf76662913f110bdd73776ed4");
const root="test-data/private/swarm/moscow76/";
const sources=[
 ["oct23",1849,"e04e3bd66623607adee3e97c2d99c7281d3cc4a9405e74431502d549aa545286"],
 ["nov23",2018,"12d60699b9e58b7518c122346f4614f8c84edf8fa5ef6eb4626c0441fb84bf78"],
 ["oct24",3278,"311673ef7311556ca6599ef1d34147eb7bced3cb579b8c09b2ffdb319638ce3a"],
 ["nov24",3356,"8b8a2b3b8498832301cac4e56950f703ddca8aea449d94f9daab5f640b954508"]
];
const rows=sources.map(([file,id,pin])=>{
 const raw=readFileSync(root+file+".txt","utf8");
 assert.equal(hash(raw),pin);
 assert.equal(raw,readFileSync(root+"independent-"+file+".txt","utf8"));
 const month="20"+file.slice(-2)+(file.startsWith("oct")?"-10":"-11");
 const days=predictions[months.indexOf(month)];
 const refs=raw.trim().split("\n").map(line=>line.split(" ").map(v=>{
  assert.match(v,/^([01]\d|2[0-3])[0-5]\d$/);
  return Number(v.slice(0,2))*60+Number(v.slice(2));
 }));
 assert.equal(days.length,refs.length);
 for(const r of refs)assert.ok(r.length===6&&r.every((v,i)=>!i||v>r[i-1]));
 for(const {date,september} of days){
  for(const mode of ["retain-close","reconstruction"]){
   const e=calculateMoscowTimetableTrial({date,mode});
   assert.deepEqual(keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180),september,date);
  }
 }
 const scores={};
 for(const model of ["base","september","january"]){
  scores[model]=keys.map((_,k)=>{
   const errors=days.map((d,i)=>Math.abs(d[model][k]-refs[i][k]));
   const worse=days.filter((d,i)=>errors[i]>Math.abs(d.base[k]-refs[i][k])).length;
   return {hits:[0,1,2,3].map(n=>errors.filter(e=>e<=n).length),worse,max:Math.max(...errors)};
  });
  console.log(month,model,scores[model].map(s=>s.hits.slice(0,2).join("/")+"w"+s.worse+"m"+s.max).join(" "));
 }
 return {month,url:"https://t.me/DUM_RF/"+id,pin,image:hash(readFileSync(root+file+".jpg")),days:days.length,engine:hash(JSON.stringify(days.map(r=>r.september))),scores};
});
writeFileSync("site/calendar/review/moscow76.json",JSON.stringify({keys,rows})+"\n");
// Independent topocentric solar events from moscow76.py, local minutes.
const jpl=JSON.parse(readFileSync(root+"jpl.json"));
assert.equal(Object.keys(jpl).length,122);
const comparison=keys.map((key,i)=>{
 const differences=predictions.flat().map(({date,september})=>Math.abs(september[i]-jpl[date][i]));
 assert.ok(differences.every(d=>Number.isFinite(d)&&d<1));
 return {key,exact:differences.filter(v=>v<0.5).length,peakSeconds:Math.ceil(Math.max(...differences)*600)/10};
});
writeFileSync("research/moscow76-jpl.json",JSON.stringify(comparison,null,2)+"\n");
