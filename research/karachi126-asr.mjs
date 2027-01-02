import Solar from "../dist/vendor/adhan/SolarTime.js";
import Astronomical from "../dist/vendor/adhan/Astronomical.js";
const rad=Math.PI/180;
const ref=h=>1.02/Math.tan((h+10.3/(h+5.11))*rad)/60;
export const modes=["center","limb","limbRefraction","bothLimbs","bothRefraction","oneMinute"];
export function shadows(latitude,longitude,margin,startYear=2010){
 const days={};
 for(let ms=Date.UTC(startYear,0,1);ms<Date.UTC(startYear+26,0,1);ms+=86400000){
  const date=new Date(ms),key=date.toISOString().slice(5,10);
  const t=new Solar(date,{latitude,longitude});
  const dec=Astronomical.interpolate(t.solar.declination,t.prevSolar.declination,t.nextSolar.declination,t.transit/24);
  const h=90-Math.abs(latitude-dec),radius=16/60;
  const target=alt=>Math.atan(1/(2+1/Math.tan(alt*rad)))/rad;
  const a=target(h),b=target(h+radius),c=target(h+radius+ref(h+radius));
  const angles=[a,a-radius,a-radius-ref(a),b-radius,c-radius-ref(c)];
  const values=angles.map(angle=>t.hourAngle(angle,true)*3600+18000+margin);
  values.push(values[0]+60);
  (days[key]??=[]).push(values);
 }
 return Object.fromEntries(Object.keys(days).sort().map(k=>[k,modes.map((_,j)=>Math.round(Math.max(...days[k].map(a=>a[j]))*1000))]));
}
