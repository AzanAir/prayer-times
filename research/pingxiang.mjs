// Positional sensitivity only. Neither boundary nor fitted point replaces a city.
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate} from "../dist/index.js";
const city=JSON.parse(read(new URL("../../location-catalog/locations.json",import.meta.url))).find(d=>d.id==="SXHWY");
assert.equal(city.city,"萍乡 · Jiangxi · China");
const ref=JSON.parse(read(new URL("../site/calendar/review/table-points.json",import.meta.url))).find(d=>d.id===city.id);
assert.equal(ref.key,"12533");
const rows=read(process.argv[2],"utf8").trim().split("\n").filter(l=>l.includes('"SXHWY"')).map(l=>JSON.parse(l));
assert.equal(rows.length,365);
const result=[];
for(const [id,latitude,longitude] of [["SXHWY",city.latitude,city.longitude],["west",city.latitude,113+35/60],["fit",27.634,113.38]]){
 const events=Array.from({length:6},()=>[365,0,0]);
 rows.forEach(({date,utc,diff},j)=>{
  assert.equal(date,new Date(Date.UTC(2027,0,1+j)).toISOString().slice(0,10));
  const e=calculateDiyanetEstimate({date,latitude,longitude,countryCode:"CN",timezone:city.timezone,diyanetProfile:"world",polar:"seasonal"});
  ["fajr","sunrise","dhuhr","asr","maghrib","isha"].forEach((key,i)=>{
   const delta=e[key].utcMinute-Date.parse(date)/60000-utc[i]+diff[i];
   events[i][1]+=+(delta===0);
   events[i][2]+=+(Math.abs(delta)<=1);
  });
 });
 result.push({id,latitude,longitude,events});
}
for(const [i,s] of [[0,ref.base],[2,ref.point]]){
 assert.deepEqual(result[i].events.map(e=>e[2]),s.within);
 assert.equal(result[i].events.reduce((a,e)=>a+e[1],0),s.exact);
}
console.log(result.map(d=>[d.id,d.events.map(r=>r[2]),d.events.map(r=>r[1])]));
writeFileSync(new URL("../site/calendar/review/pingxiang.json",import.meta.url),JSON.stringify(result)+"\n");
