// Extrapolate the last corrected summer clock along the 20-minute autumn ramp.
// All interpolation uses UTC, so changes of civil offset do not enter the fit.
import {experimentalMinutes} from "../dist/turkey.js";
export function returnRamp(point,day,base,trial){
 const plan=new Map();
 for(const [key,idx,sign] of [["fajr",0,1],["isha",5,-1]]){
  const first=trial[key].utcMinute-day*1440;
  if(first===base[key].utcMinute-day*1440)continue;
  const start=first*sign;
  for(let n=1;n<100;n++){
   const raw=experimentalMinutes(day+n,point.latitude,point.longitude,false,"solar-16")[idx]-(day+n)*1440;
   if(sign*raw-start<20)continue;
   for(let j=1;j<n;j++){
    if(!plan.has(day+j))plan.set(day+j,{});
    plan.get(day+j)[key]=(day+j)*1440+Math.round(first+sign*20*j/(n-1));
   }
   // The original ramp can end later than the new one.
   for(let j=n;j<100;j++){
    const at=day+j;
    const c=experimentalMinutes(at,point.latitude,point.longitude,false,"solar-16")[idx];
    const old=experimentalMinutes(at,point.latitude,point.longitude,false,undefined,"seasonal")[idx];
    if(c===old)break;
    if(!plan.has(at))plan.set(at,{});
    plan.get(at)[key]=c;
   }
   break;
  }
 }
 return plan;
}
