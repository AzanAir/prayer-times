// Independent test of the fixed 2010 MWL model. Preserve the published column date.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
import {yearModel} from "./mwl51-model.mjs";
const dir="test-data/private/swarm/belgium51/";
const digests={};
function pin(file,expected){
 const bytes=readFileSync(file);
 const digest=createHash("sha256").update(bytes).digest("hex");
 if(expected)assert.equal(digest,expected);
 digests[file.split("/").pop()]=digest;
 return bytes;
}
pin("research/mwl51-model.mjs","448b91bc6d3e59205f1117a67a1213d81ea428699460140c8c88b574136f78ab");
pin(dir+"Belgium.pdf","fe3ab4e5556f23e7cd7077fcb8d96905ef23593ae3970bfb2cba24324a96d2e7");
const heights=JSON.parse(pin(dir+"dem.json","672b34d0ea3c6497f93ba26048b5c518ecfd7c84d21e978cb43d6ae77a1b74ab")).elevation;
const rows=JSON.parse(pin(dir+"rows.json","02d9e83d390c42f1fa3484711807bc0f502f811df4a0ae1f7ce0a330cc17fb9e"));
const points=JSON.parse(pin(dir+"points.json","0246dc0561583be26fa2bb1b1a2e02aef4f6e800cf91463aba9fce6207b6cdaa"));
const query="https://api.open-meteo.com/v1/elevation?"+["latitude","longitude"].map(k=>k+"="+points.map(p=>p[k]).join(",")).join("&");
assert.equal(query,pin(dir+"query.txt","7a4c8bf992db3c776e6cd4a0ee61b8e53dab50c0ab84320505258d2cdfbeac61").toString());
assert.equal(heights.length,18);
assert.equal(new Set(points.map(p=>p.id)).size,18);
assert.deepEqual(Object.keys(rows).filter(n=>!points.some(p=>p.source===n)),["Seraing","Saint-Nicolas"]);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>[0,0,0,0];
const stats=()=>keys.map(()=>({n:0,base:empty(),trial:empty(),lost:empty(),gain:empty()}));
const gap=(v,t)=>Math.abs((Math.round(v)-t+2160)%1440-720);
function add(r,base,trial,t){
 r.n++;
 const a=gap(base,t),b=gap(trial,t);
 for(let k=0;k<=3;k++){
  r.base[k]+=+(a<=k);r.trial[k]+=+(b<=k);
  r.lost[k]+=+(a<=k&&b>k);r.gain[k]+=+(a>k&&b<=k);
 }
}
function clock(value){
 assert.match(value,/^(?:\*?#)?(?:[01]\d|2[0-3]):[0-5]\d$/);
 return Number(value.slice(-5,-3))*60+Number(value.slice(-2));
}
const region={days:0,total:stats(),cities:[],afterMidnight:0};
const misses=[];
for(const [i,p] of points.entries()){
 const {latitude,longitude,timezone,id,source:name}=p;
 assert.equal(timezone,"Europe/Brussels");
 const height=heights[i];
 const {list,ratio}=yearModel(p,2010,height);
 const city={id,name,city:p.city,latitude,longitude,timezone,height,ratio,days:rows[name].length,events:stats()};
 const digest=createHash("sha256");
 const dates=new Set();
 for(const [date,dst,values] of rows[name]){
  assert(!dates.has(date));dates.add(date);
  assert.equal(dst,date>="2010-03-28"&&date<"2010-10-31");
  const index=(Date.parse(date)-Date.UTC(2010,0,1))/86400000;
  const trial=list[index].map(t=>Math.round(t)+(dst?120:60));
  const baseline=calculatePrayerEvents({latitude,longitude,timezone,date,method:"mwl"});
  digest.update([date,...trial].join(",")+"\n");
  for(const [k,key] of keys.entries()){
   const ref=clock(values[k]);
   if(key==="isha"&&ref<720)region.afterMidnight++;
   for(const event of [region.total[k],city.events[k]])add(event,clock(baseline[key].time),trial[k],ref);
   if(gap(trial[k],ref)>3)misses.push([id,date,key,gap(trial[k],ref),values[k].includes("#")]);
  }
 }
 city.digest=digest.digest("hex");
 region.cities.push(city);
 region.days+=city.days;
}
assert.equal(region.days,18*365-31);
const outsideThree=keys.map(key=>{
 const group=misses.filter(m=>m[2]===key);
 return {n:group.length,marked:group.filter(m=>m[4]).length,maximum:Math.max(0,...group.map(m=>m[3]))};
});
const result={outsideThree,keys,year:2010,pdf:"https://astronomycenter.net/Belgium.pdf",query,digests,
 excluded:["Seraing","Saint-Nicolas"],missing:{page:89,city:"Mechelen",month:5,days:31},regions:{BE:region}};
writeFileSync("site/calendar/review/belgium51.json",JSON.stringify(result,null,2)+"\n");
writeFileSync(dir+"misses.json",JSON.stringify(misses));
console.log(region.days,region.afterMidnight,region.total,misses.length,misses.slice(0,4));
