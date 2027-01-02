import Solar from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents as calc} from "../dist/index.js";
export const point={latitude:55.741469,longitude:37.615561,timezone:"Europe/Moscow",method:"russia"};
export const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const rad=Math.PI/180,lat=point.latitude*rad;
function arc(dec,alt){
 const d=dec*rad;
 const c=(Math.sin(alt*rad)-Math.sin(lat)*Math.sin(d))/(Math.cos(lat)*Math.cos(d));
 return Math.acos(Math.min(1,Math.max(-1,c)))*4/rad;
}
export function geometry(date){
 const s=new Solar(new Date(date),point);
 const am=s.solar.declination,pm=(am+s.nextSolar.declination)/2,noon=s.transit*60+180;
 const rise=arc(am,-50/60),set=arc(pm,-50/60);
 return [noon-Math.min(arc(am,-18),rise+.30*(1440-2*rise)),noon-rise-5,noon+5,0,noon+set+5,noon+arc(pm,-15)];
}
export const times=e=>keys.map(k=>+e[k].time.slice(0,2)*60+ +e[k].time.slice(-2)+e[k].dayOffset*1440);
export function predict(date,anchor=116){
 const year=+date.slice(0,4),day=(Date.parse(date)-Date.UTC(year,0,1))/86400000+1;
 const a=geometry(date),base=times(calc({...point,date}));
 a[3]=base[3];
 if(day>=107)a[0]=Math.min(geometry(Date.UTC(year,0,107))[0]-(day-107),a[1]-115);
 if(day>=anchor)a[5]=Math.max(geometry(Date.UTC(year,0,anchor))[5]+day-anchor,a[4]+115);
 const raw=a.map(Math.round);
 return {date,base,raw,safe:raw.map((v,i)=>Math.abs(v-base[i])<=1?base[i]:v)};
}
