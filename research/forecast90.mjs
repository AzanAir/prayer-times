import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const point={latitude:55.741469,longitude:37.615561};
const input={...point,method:"russia",timezone:"Europe/Moscow"};
const hash=b=>createHash("sha256").update(b).digest("hex");
function solar(date,angle=18){
 const sun=new SolarTime(new Date(date),point);
 const rad=Math.PI/180,lat=point.latitude*rad;
 function arc(deg,alt){
  const dec=deg*rad;
  return Math.acos(Math.min(1,Math.max(-1,
   (Math.sin(alt*rad)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec))
  )))*4/rad;
 }
 const noon=sun.transit*60+180,am=sun.solar.declination,pm=(am+sun.nextSolar.declination)/2;
 const rise=Math.round(noon-arc(am,-50/60))-5;
 const set=Math.round(noon+arc(pm,-50/60))+5;
 return {rise,set,noon:Math.round(noon)+5,dawn:Math.round(noon-arc(am,-angle))};
}
function monthRows(year,month){
 const anchor=solar(year+"-07-27").rise-115;
 return Array.from({length:month===6?30:31},(_,i)=>{
  const date=year+"-0"+month+"-"+String(i+1).padStart(2,"0");
  const e=calculatePrayerEvents({...input,date});
  const base=keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180);
  const {rise,set,noon,dawn}=solar(date);
  const fajr=month===6||i<=26?rise-115:Math.max(dawn,anchor+i-26);
  const trial=[fajr,rise,noon,base[3],set,set+115];
  const selected=trial.map((v,k)=>Math.abs(v-base[k])<=1?base[k]:v);
  for(const a of [base,trial,selected])assert.ok(a.every((v,k)=>Number.isInteger(v)&&(!k||a[k-1]<v)));
  return {date,base,trial,selected};
 });
}
const counts=()=>[0,0,0,0];
function compare(year,forecast,actual){
 const scores=keys.map(key=>({key,base:counts(),trial:counts(),selected:counts(),lost:counts(),gained:0,worse:0}));
 assert.equal(actual.length,forecast.length);
 actual.forEach((line,i)=>{
  assert.equal(line.length,6);
  const target=line.map(v=>{
   assert.match(v,/^(?:[01]\d|2[0-3])[0-5]\d$/);
   return Number(v.slice(0,2))*60+Number(v.slice(2));
  });
  assert.ok(target.every((v,k)=>!k||v>target[k-1]));
  const row=forecast[i];
  scores.forEach((s,k)=>{
   const [a,b,c]=["base","trial","selected"].map(model=>Math.abs(row[model][k]-target[k]));
   for(let t=0;t<4;t++){
    s.base[t]+=+(a<=t);s.trial[t]+=+(b<=t);s.selected[t]+=+(c<=t);
    s.lost[t]+=+(a<=t&&c>t);
   }
   s.gained+=+(a>3&&c<=3);
   s.worse+=+(c>a);
  });
 });
 return {year,first:forecast[0].date,days:forecast.length,scores,forecastDigest:hash(JSON.stringify(forecast))};
}
export {monthRows,compare,hash,solar};
