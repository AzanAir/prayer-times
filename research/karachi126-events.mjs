import {sources,folder,degree,hash} from "./karachi126-plan.mjs";
import {writeFileSync as write} from "node:fs";
import Solar from "../dist/vendor/adhan/SolarTime.js";
export const allowances=[[16,60],[12,65],[36,85],[16,60]];
export function series(latitude,longitude,margin,early,height,startYear=2010){
 const days={};
 for(let ms=Date.UTC(startYear,0,1);ms<Date.UTC(startYear+26,0,1);ms+=86400000){
  const date=new Date(ms),key=date.toISOString().slice(5,10);
  const t=new Solar(date,{latitude,longitude});
  const clocks=[t.hourAngle(-18,false),t.sunrise,t.transit,t.afternoon(2),t.sunset,t.hourAngle(-18,true)];
  (days[key]??=[]).push(clocks.map(x=>x*3600+18000));
 }
 const shift=[-early,-early-height,margin,margin,margin+height,margin];
 return Object.fromEntries(Object.keys(days).sort().map(k=>[k,shift.map((s,i)=>Math.round(((i<2?Math.min:Math.max)(...days[k].map(a=>a[i]))+s)*1000))]));
}
if(import.meta.main)for(const [i,[city,file,lat,lon,margin]] of sources.entries()){
 const bytes=JSON.stringify(series(degree(lat),degree(lon),margin,...allowances[i]));
 write(folder+file+".events",bytes,{flag:"wx"});
 console.log(city,hash(bytes));
}
