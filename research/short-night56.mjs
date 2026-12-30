// Scheduling sensitivity only. No provider clocks enter this comparison.
import assert from "node:assert/strict";
import { readFileSync,writeFileSync } from "node:fs";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import { offsetResolver } from "../dist/timezone.js";
import { calculateCheckedOvernightEvents as checked } from "../dist/index.js";

const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
assert.equal(catalog.length,8490);
const points=catalog.filter(p=>p.latitude>=65);
const day=86400000;
function pair(p,t,highLatitude){
 const o={...p,method:"moonsighting",moonsightingProfile:"method-2",highLatitude};
 const events=ms=>checked({...o,date:new Date(ms).toISOString().slice(0,10)},false).events;
 try{
  const a=events(t),b=events(t+day);
  return [a.maghrib.utcMinute,a.isha.utcMinute,b.fajr.utcMinute,b.sunrise.utcMinute];
 }catch(e){
  if(e instanceof RangeError&&e.message.startsWith("local_prayer_"))return null;
  throw e;
 }
}
const rows=[];
for(const year of [2025,2026,2027,2028]){
 const r={year,sites:points.length,days:0,nights:0,both:0,changed:0,largestChange:0,lost:0,gained:0,neither:0,marginClash:0};
 for(const p of points){
  const offset=offsetResolver(p.timezone);
  for(let t=Date.UTC(year,0,1);t<Date.UTC(year+1,0,1);t+=day){
   r.days++;
   let ms=t,s=new SolarTime(new Date(t),p);
   const noon=Math.round(s.transit*60),local=noon+offset(t/60000+noon);
   if(local<0||local>=1440){
    ms+=local<0?day:-day;
    s=new SolarTime(new Date(ms),p);
   }
   if(Number.isFinite(s.sunrise)||!Number.isFinite(s.sunset))continue;
   const set=ms/60000+s.sunset*60,rise=ms/60000+1440+new SolarTime(new Date(ms+day),p).sunrise*60;
   if(!(rise>set&&Number.isFinite(rise)))continue;
   r.nights++;
   const a=pair(p,t,"angle"),b=pair(p,t,"seventh");
   if(a&&b){
    r.both++;
    assert.equal(a[0],b[0]);assert.equal(a[3],b[3]);
    const d=Math.max(Math.abs(a[1]-b[1]),Math.abs(a[2]-b[2]));
    if(d)r.changed++;
    r.largestChange=Math.max(r.largestChange,d);
   }else if(a){
    r.lost++;
    if(Math.round(set+(rise-set)/7)<=a[0])r.marginClash++;
   }else if(b)r.gained++;
   else r.neither++;
  }
 }
 rows.push(r);
}
console.table(rows);
writeFileSync(new URL("../site/calendar/review/short-night56.json",import.meta.url),JSON.stringify(rows,null,2)+"\n");
