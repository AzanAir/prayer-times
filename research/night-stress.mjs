import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateCheckedOvernightEvents} from "../dist/index.js";
const list=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url))).filter(p=>p.latitude>=55);
const [period,path]=process.argv.slice(2);
const year=Number(period);
assert.ok([2025,2026,2027,2028].includes(year));
const summary={year,locations:list.length,total:0,changed:0,largest:0,oldOverlap:0,overlap:0,newOverlap:0,checked:0,rejected:{},minimumChangedGap:null};
const issues=[];
for(const point of list){
 let last;
 for(let t=Date.UTC(year,0,0);t<Date.UTC(year+1,0,1);t+=86400000){
   const date=new Date(t).toISOString().slice(0,10);
   const options={...point,date,method:"moonsighting",moonsightingProfile:"method-2-previous-night"};
   const a=calculatePrayerEvents({...options,moonsightingProfile:"method-2"});
   if(!last){last=a;continue;}
   const b=calculatePrayerEvents(options);
   summary.total++;
   for(const k of ["sunrise","dhuhr","asr","maghrib","isha"])assert.deepEqual(a[k],b[k]);
   const g=a.fajr.utcMinute-last.isha.utcMinute,h=b.fajr.utcMinute-last.isha.utcMinute;
   if(g!==h){
     summary.changed++;
     summary.largest=Math.max(summary.largest,Math.abs(h-g));
     summary.minimumChangedGap=Math.min(summary.minimumChangedGap??Infinity,h);
   }
   if(g<=0)summary.oldOverlap++;
   if(h<=0){
     summary.overlap++;
     if(g>0)summary.newOverlap++;
   }
   if(g<=0||h<=0){
     let status="ok";
     try{
       calculateCheckedOvernightEvents(options,false);
       summary.checked++;
     }catch(e){
       if(!(e instanceof RangeError)||!e.message.startsWith("local_prayer_"))throw e;
       status=e.message;
       summary.rejected[status]=(summary.rejected[status]??0)+1;
     }
     issues.push({id:point.id,date,g,h,status,previousEstimated:last.isha.estimated,dawnEstimated:b.fajr.estimated});
   }
   last=a;
 }
}
console.log(summary);
writeFileSync(path,JSON.stringify({summary,issues})+"\n");
