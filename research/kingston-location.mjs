import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
const city=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url))).find(d=>d.id==="C3AEE");
assert.equal(city.city,"Kingston · Ontario · Canada");
const clocks=readFileSync(process.argv[2],"utf8").trim().split(/\r?\n/).map(s=>JSON.parse(s));
assert.equal(clocks.length,365);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const sites=[
 ["ISK",44.28452,-76.54206,"https://mapcarta.com/W656853729"],
 [city.id,city.latitude,city.longitude,null],
 ["OSM",44.2333,-76.52,"https://wiki.openstreetmap.org/wiki/Canada%3AOntario%3AKingston"]
];
const rows=sites.map(([id,latitude,longitude,url])=>{
 const events=keys.map(()=>({within:[0,0,0,0],loss:0,gain:0,changed:0,maxShift:0}));
 for(const [i,{date,utc,diff,tz,lat,lon}] of clocks.entries()){
  assert.equal(date,new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10));
  assert.deepEqual([lat,lon,tz],[44.28452,-76.54206,city.timezone]);
  const calc=calculatePrayerEvents({latitude,longitude,timezone:tz,method:"isna",date});
  for(const [j,key] of keys.entries()){
   const shift=calc[key].utcMinute-Date.parse(date)/60000-utc[j];
   if(id==="ISK")assert.equal(shift,0);
   const r=events[j],err=Math.abs(diff[j]+shift),before=Math.abs(diff[j])<=1;
   r.changed+=+(shift!==0);
   r.maxShift=Math.max(r.maxShift,Math.abs(shift));
   r.gain+=+(!before&&err<=1);
   r.loss+=+(before&&err>1);
   for(let k=0;k<=3;k++)r.within[k]+=+(err<=k);
  }
 }
 return {id,latitude,longitude,url,events};
});
writeFileSync(new URL("../site/calendar/review/kingston-location.json",import.meta.url),JSON.stringify(rows,null,2)+"\n");
