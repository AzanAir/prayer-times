// Change the Isha angle and the reference point independently.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateJakimHistoricalZone} from "../dist/index.js";
const output=new URL("../site/calendar/review/",import.meta.url);
const direct=JSON.parse(readFileSync(new URL("jakim-direct.json",output)));
const results=[];
for(const [zone,latitude,longitude] of [["KTN01",6+1/60,101+59/60],["KTN02",4+57/60,101+30/60]]){
 const rows=readFileSync(process.argv[2],"utf8").trim().split(/\r?\n/).map(l=>JSON.parse(l)).filter(d=>d.id===zone);
 assert.equal(rows.length,365);
 const ref=direct.find(d=>d.zone===zone&&d.year===2026);
 assert.ok(ref.events.every(e=>e.same===365));
 for(const point of ["city","zone"])for(const angle of [18,17]){
  const counts=[0,0,0,0],loss=[0,0,0,0],gain=[0,0,0,0];
  for(const [i,{date,lat,lon,tz,utc,diff}] of rows.entries()){
   assert.equal(date,new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10));
   const opt={date,method:"jakim",timezone:tz,latitude:point==="city"?lat:latitude,longitude:point==="city"?lon:longitude};
   const calc=calculatePrayerEvents({...opt,jakimRegion:angle===17?"kelantan":undefined});
   if(point==="city")["fajr","sunrise","dhuhr","asr","maghrib"].forEach((key,j)=>assert.equal(calc[key].utcMinute-Date.parse(date)/60000,utc[j]));
   if(point==="zone"&&angle===17)assert.equal(calc.isha.utcMinute,calculateJakimHistoricalZone({zone,date}).isha.utcMinute);
   const delta=calc.isha.utcMinute-Date.parse(date)/60000-utc[5];
   if(point==="city"&&angle===18)assert.equal(delta,0);
   for(let k=0;k<=3;k++){
    const a=Math.abs(diff[5])<=k,b=Math.abs(delta+diff[5])<=k;
    counts[k]+=+b;loss[k]+=+(a&&!b);gain[k]+=+(!a&&b);
   }
  }
  if(point==="zone"&&angle===17)assert.equal(counts[0],ref.events[5].exact);
  results.push({zone,point,angle,counts,loss,gain});
 }
}
writeFileSync(new URL("kelantan-window.json",output),JSON.stringify(results,null,2)+"\n");
console.table(results);
