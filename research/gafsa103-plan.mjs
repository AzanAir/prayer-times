import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {createHash} from "node:crypto";
export const digest=b=>createHash("sha256").update(b).digest("hex");
export const points={inm:{latitude:34.421,longitude:8.787},catalog:{latitude:34.425,longitude:8.78417}};
export function plan(year){
 const dip=Math.acos(6371000/(6371000+314))*180/Math.PI;
 return Array.from({length:year===2026?120:92},(_,i)=>{
  const date=new Date(Date.UTC(year,year===2026?1:2,1+i)).toISOString().slice(0,10);
  const row={date};
  for(const [name,point] of Object.entries(points)){
   const a=calculatePrayerEvents({...point,date,timezone:"Africa/Tunis",method:"tunisia"});
   const sun=new SolarTime(new Date(date),point);
   const base=[a.imsak,a.maghrib].map(e=>e.utcMinute-Date.parse(date)/60000+60);
   const trial=[50+Math.round(60*sun.hourAngle(-18-dip,false)),62+Math.round(60*sun.hourAngle(-50/60-dip,true))];
   row[name]={base,trial};
  }
  return row;
 });
}
