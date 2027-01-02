import {solar,hash} from "./forecast90.mjs";
import {calculatePrayerEvents} from "../dist/index.js";
export const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const input={latitude:55.741469,longitude:37.615561,timezone:"Europe/Moscow",method:"russia"};
export function forecast(month,angle=18){
 const anchor=solar("2022-07-27").rise-115;
 return Array.from({length:new Date(Date.UTC(2022,month,0)).getUTCDate()},(_,i)=>{
  const date=new Date(Date.UTC(2022,month-1,i+1)).toISOString().slice(0,10);
  const e=calculatePrayerEvents({...input,date});
  const base=keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180);
  const {rise,set,noon,dawn}=solar(date,angle);
  const fajr=Math.max(dawn,anchor+(Date.parse(date)-Date.UTC(2022,6,27))/86400000);
  const trial=[fajr,rise,noon,base[3],set,base[5]];
  const selected=trial.map((v,k)=>Math.abs(v-base[k])<=1?base[k]:v);
  return {date,base,trial,selected};
 });
}
export const pins=Array.from({length:5},(_,i)=>hash(JSON.stringify(forecast(i+8))));
