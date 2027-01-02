// Fixed before downloading the three additional General tables. No shifts or fits.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculatePrayerEvents,createCatalogCalculator} from "../dist/index.js";
import {minute} from "./moonsighting-calendar.mjs";
import prior from "../site/calendar/review/moon60.json" with {type:"json"};
const points=JSON.parse(readFileSync("../location-catalog/locations.json"));
const calc=createCatalogCalculator(points);
const hash=v=>createHash("sha256").update(v).digest("hex");
const dir="test-data/private/swarm/moon88/";
const plan=[
 ["5ZFPR",2027,"adf76c3896b05bcd2ca92c359760e6d87aa66b7429a1ba078061dd7b1bff8968","49c113f2f94ea56381ac8ba13f879881cb82b42618772be2061bf81783496205"],
 ["D8F7Q",2028,"636f18627bbd04060c06dcb30d43ff03f404dd314f9f52121bd53a3993249d32","d318366c83d2654f27c0ec3e5dd3af471fe35836998ab853b1bb4b9eb910950f"],
 ["25W9J",2029,"12348f8690308dda42b65ccd1ab29701a9d47afdfce535a3a5aa26cba96dcb71","f678f490629939b178dbf4fb5262477ef84c2c9eb66c0b2b89824d1328bd477f"]
];
const rows=[];
for(const [id,year,prediction,sha256] of plan){
 const {city,latitude,longitude,timezone}=points.find(p=>p.id===id);
 assert.ok(prior.records.some(p=>p.id===id)&&!prior.records.some(p=>p.id===id&&p.year===year));
 const url="https://www.moonsighting.com/praytable.php?year="+year+"&tz="+timezone+"&lat="+latitude+"&lon="+longitude+"&method=0&both=true&time=0";
 const html=readFileSync(dir+id+".html","utf8");
 assert.equal(hash(html),sha256);
 assert.ok(html.includes("latitude is "+latitude+", the longitude is "+longitude+", and the timezone is "+timezone));
 assert.deepEqual([...html.matchAll(/<th>(.*?)<\/th>/g)].map(m=>m[1].trim()),[String(year),"Fajr","Sunrise","Dhuhr","Asr(S)","Asr(H)","Maghrib","Isha"]);
 const days=[...html.matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].map(m=>[...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gs)].map(t=>t[1].trim())).filter(r=>r.length);
 assert.equal(days.length,(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000);
 const saved=readFileSync(dir+id+".json","utf8");
 assert.equal(hash(saved),prediction);
 const forecast=JSON.parse(saved);
 const stats=()=>Array.from({length:7},()=>[0,0,0,0]);
 const row={id,year,city,latitude,longitude,timezone,url,sha256,prediction,days:days.length,base:stats(),now:stats(),loss:stats()};
 for(const [i,c] of days.entries()){
  const d=new Date(Date.UTC(year,0,i+1)),date=d.toISOString().slice(0,10);
  assert.equal(c.length,8);
  assert.equal(c[0].replace(/\s+/g," "),d.toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
  for(const madhab of ["standard","hanafi"]){
   const opt={date,madhab,method:"moonsighting"};
   const a=calc(id,{...opt,catalogProfile:"standard"});
   const b=calculatePrayerEvents({...opt,latitude,longitude,timezone,moonsightingProfile:madhab==="standard"?"general-standard":"method-0"});
   assert.deepEqual(forecast[i],[date,b.dhuhr.utcMinute,b.maghrib.utcMinute]);
   assert.deepEqual({...b,dhuhr:a.dhuhr,maghrib:a.maghrib},a);
   if(!process.argv.includes("--preview"))assert.deepEqual(calc(id,opt),b);
   for(const [j,key] of ["fajr","sunrise","dhuhr","asr","asr","maghrib","isha"].entries()){
    if(madhab==="hanafi"?j!==4:j===4)continue;
    let ref=minute(c[j+1]);
    if(key==="isha"&&ref<minute(c[6]))ref+=1440;
    const err=e=>Math.abs(minute(e.time)+1440*e.dayOffset-ref);
    const x=err(a[key]),y=err(b[key]);
    for(let k=0;k<=3;k++){
     row.base[j][k]+=+(x<=k);row.now[j][k]+=+(y<=k);row.loss[j][k]+=+(x<=k&&y>k);
    }
   }
  }
 }
 console.log(id,row.now.map(x=>x[1]),row.loss.flat().reduce((s,x)=>s+x));
 rows.push(row);
}
if(!process.argv.includes("--preview"))writeFileSync("site/calendar/review/moon88.json",JSON.stringify(rows,null,2)+"\n");
