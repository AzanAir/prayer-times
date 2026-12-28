import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateJakimHistoricalZone,calculateJakimCatalogTrial} from "../dist/index.js";
import previous from "../site/calendar/review/kedah-monthly.json" with {type:"json"};
const [primary,extra,holdout]=process.argv.slice(2);
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
assert.equal(catalog.length,8490);
const location=catalog.find(p=>p.id==="5AHSG");
assert.deepEqual(location,{id:"5AHSG",city:"Sungai Petani · Malaysia",latitude:5.64643,longitude:100.497881,timezone:"Asia/Kuala_Lumpur",countryCode:"MY"});
const zone="KDH02",keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>keys.map(()=>[0,0,0,0]);
const output=[];
for(let year=2023;year<=2026;year++){
 const prev=previous.find(r=>r.zone===zone&&r.year===year);
 const csv=year===2024||year===2026;
 const file=csv?primary+"/kedah"+year+".csv":(year===2023?holdout:extra)+"/KDH02-"+year+".json";
 const bytes=readFileSync(file);
 const digest=createHash("sha256").update(bytes).digest("hex");
 assert.equal(digest,[
  "66322364f6df1c5454ec230e786dc2c0ebe5469c9a5a208639a1de6e779b2b14",
  "163955f970c3611074ccc849f67a55751d7a1af53b80a98d794e643622333fff",
  "833ed22f400a581e11aa98adf4a08da951eed332020fdec765e3c9c84f6cd2c8",
  "8ab4848481ef36989ba22a718fe100c25f0bd72e2027d01447b2ae8f8b533f10"
 ][year-2023]);
 const data=csv?bytes.toString().trim().split("\n"):JSON.parse(bytes).prayerTime;
 assert.equal(data.length,prev.days);
 const r={id:location.id,zone,year,days:data.length,digest,city:counts(),trial:counts(),gain:0,lost:0,exactLost:0,misses:[]};
 for(const [j,row] of data.entries()){
  const midnight=Date.UTC(year,0,1+j);
  const date=new Date(midnight).toISOString().slice(0,10);
  if(csv)assert.equal(row.split(",")[0],date);
  else assert.equal(row.date,[date.slice(-2),"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[new Date(midnight).getUTCMonth()],year].join("-"));
  const city=calculatePrayerEvents({...location,method:"jakim",date});
  const {events:trial,zone:selected}=calculateJakimCatalogTrial({location,date});
  assert.equal(selected,zone);
  assert.deepEqual(trial,calculateJakimHistoricalZone({zone,date}));
  keys.forEach((key,i)=>{
   const ref=csv?Number(row.split(",")[8+i]):row[key==="sunrise"?"syuruk":key].split(":").slice(0,2).reduce((a,b)=>a*60+Number(b),0);
   assert.ok(Number.isInteger(ref)&&ref>0&&ref<1440);
   const delta=e=>e[key].utcMinute-midnight/60000+480-ref;
   const a=delta(city),b=delta(trial);
   for(const [scores,d] of [[r.city,a],[r.trial,b]])
    scores[i].forEach((_,m)=>scores[i][m]+=+(Math.abs(d)<=m));
   r.gain+=+(Math.abs(a)>1&&Math.abs(b)<=1);
   r.lost+=+(Math.abs(a)<=1&&Math.abs(b)>1);
   r.exactLost+=+(a===0&&b!==0);
   if(Math.abs(b)>1)r.misses.push([date,key,a,b]);
  });
 }
 assert.deepEqual(r.trial,prev.stats.asrOnly.map(x=>x.hit));
 console.log(year,digest,r.gain,r.lost,r.exactLost,r.misses);
 output.push(r);
}
writeFileSync(new URL("../site/calendar/review/kedah-city.json",import.meta.url),JSON.stringify(output)+"\n");
