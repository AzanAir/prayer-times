// Fixed geographic inputs and published month boundaries. No observed time is a predictor.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateJakimCatalogTrial,calculatePrayerEvents,calculateJakimZoneEvents,explainPrayerEvents} from "../dist/index.js";
import {createHash} from "node:crypto";
import refs from "./malaysia-jupem.json" with {type:"json"};
import controls from "./kedah-controls.json" with {type:"json"};
import prior from "../site/calendar/review/kedah-monthly.json" with {type:"json"};
const [primary,extra,holdout,blind,archive]=process.argv.slice(2);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const dms=([d,m,s])=>d+m/60+s/3600;
const mins=t=>parseInt(t)*60+Number(t.slice(3,5));
const cache=new Map();
function schedule(zone,date){
 const key=zone+date;
 if(cache.has(key))return cache.get(key);
 const points=(controls[zone]??refs[zone]).points.map(([a,b])=>({latitude:dms(a),longitude:dms(b)}));
 const perPoint=points.map(p=>explainPrayerEvents({...p,date,method:"jakim",timezone:"Asia/Kuala_Lumpur"}).details);
 const zoneTimes=calculateJakimZoneEvents({date,points});
 const result=keys.map((event,i)=>({
  raw:(i===1?Math.min:Math.max)(...perPoint.map(p=>p[event].baseUtcMs))/60000,
  time:mins(zoneTimes[event].time)
 }));
 cache.set(key,result);
 return result;
}
function load(year,zone){
 if([2024,2026].includes(year)&&["KDH02","KDH05"].includes(zone)){
  const start=zone==="KDH02"?8:14;
  return readFileSync(primary+"/kedah"+year+".csv","utf8").trim().split("\n").map(line=>{
   const r=line.split(",");
   return [r[0],r[1],r.slice(start,start+6).map(Number)];
  });
 }
 const path=year<=2022?blind+"/KDH05-"+year+".json":year===2023?holdout+"/"+zone+"-2023.json":year===2026?archive+"/"+zone+"-direct.json":extra+"/"+zone+"-"+year+".json";
 const bytes=readFileSync(path);
 if(year===2021)assert.equal(createHash("sha256").update(bytes).digest("hex"),"59b51d64e32761c217d9277da15dc0fa90f27d10ae08bb694f086dc63ab2b08e");
 if(year===2022)assert.equal(createHash("sha256").update(bytes).digest("hex"),"079c5f116e8d56af4189fab51a88602b8284d30bac7a65d40704dfd205cdc6cf");
 if(year===2023)assert.equal(createHash("sha256").update(bytes).digest("hex"),zone==="KDH02"?
  "66322364f6df1c5454ec230e786dc2c0ebe5469c9a5a208639a1de6e779b2b14":
  "f37f6d425384b43e7bb9c93452cbbab021286fa287b69d8f3e8a6f5ceec20f2c");
 const data=JSON.parse(bytes);
 assert.equal(data.zone,zone);
 return data.prayerTime.map((r,j)=>{
  const d=new Date(Date.UTC(year,0,j+1));
  assert.equal(r.date,[String(d.getUTCDate()).padStart(2,"0"),"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[d.getUTCMonth()],year].join("-"));
  return [d.toISOString().slice(0,10),r.hijri,keys.map(k=>mins(r[k==="sunrise"?"syuruk":k]))];
 });
}
const priorGuard=JSON.parse(readFileSync(new URL("../site/calendar/review/seasonal-controls.json",import.meta.url))).kedah;
const results=[];
const location=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url))).find(r=>r.id==="365FH");
assert.deepEqual([location.latitude,location.longitude,location.timezone,location.countryCode],[5.388635,100.56181,"Asia/Kuala_Lumpur","MY"]);
for(const {zone,year,days,stats} of [{zone:"KDH05",year:2021,days:365},{zone:"KDH05",year:2022,days:365},...prior]){
 const rows=load(year,zone);
 assert.equal(rows.length,days);
 const groups=new Map();
 const supported=zone==="KDH05"&&year>=2023&&year<=2026;
 const digest=createHash("sha256");
 for(const [j,[date,hijri,ref]] of rows.entries()){
  assert.equal(date,new Date(Date.UTC(year,0,j+1)).toISOString().slice(0,10));
  const month=hijri.slice(0,7);
  if(!groups.has(month))groups.set(month,[]);
  groups.get(month).push({date,ref,local:schedule(zone,date),base:schedule("KDH01",date)});
 }
 const counts=()=>keys.map(()=>[0,0,0,0]);
 const kulim=zone==="KDH05";
 const result={zone,year,days,daily:counts(),trial:counts(),gain:0,lost:0,exactLost:0};
 if(kulim)Object.assign(result,{city:counts(),cityGain:0,cityLost:0,cityExactLost:0,misses:[]});
 for(const group of groups.values()){
  const offset=i=>Math.round(Math.max(...group.map(r=>r.local[i].raw-r.base[i].raw)));
  const dawn=offset(0),shadow=offset(3);
  const seconds=Math.max(...group.map(r=>Math.round((r.local[3].raw-r.base[3].raw)*60)));
  const uncertain=Math.abs(seconds-60*shadow)>=29;
  for(const {date,ref,local,base} of group){
   const actual=supported?calculateJakimCatalogTrial({date,location}):null;
   if(actual){
    assert.equal(actual.zone,zone);
    assert.equal(actual.events.fajr.utcMinute-actual.events.imsak.utcMinute,10);
    digest.update([date,...keys.map(k=>actual.events[k].time)].join(",")+"\n");
   }
   const city=kulim?calculatePrayerEvents({...location,method:"jakim",date}):null;
   keys.forEach((key,i)=>{
    const old=local[i].time;
    const value=i===0?Math.max(old,base[i].time+dawn):i===3&&!uncertain?base[i].time+shadow:old;
    if(actual)assert.equal(actual.events[key].utcMinute-Date.parse(date)/60000+480,value,date+" "+key);
    const a=old-ref[i],b=value-ref[i];
    const record=(scores,d)=>scores[i].forEach((_,n)=>scores[i][n]+=+(Math.abs(d)<=n));
    record(result.daily,a);record(result.trial,b);
    result.gain+=+(Math.abs(a)>1&&Math.abs(b)<=1);
    result.lost+=+(Math.abs(a)<=1&&Math.abs(b)>1);
    result.exactLost+=+(a===0&&b!==0);
    if(kulim){
     const c=mins(city[key].time)-ref[i];
     record(result.city,c);
     result.cityGain+=+(Math.abs(c)>1&&Math.abs(b)<=1);
     result.cityLost+=+(Math.abs(c)<=1&&Math.abs(b)>1);
     result.cityExactLost+=+(c===0&&b!==0);
     if(Math.abs(b)>1)result.misses.push([date,key,c,a,b]);
    }
   });
  }
 }
 if(stats){
  assert.deepEqual(result.daily,stats.daily.map(r=>r.hit));
  if(year!==2023)assert.deepEqual(result.trial[3],priorGuard.find(r=>r.zone===zone&&r.year===year).trial);
 }
 console.log(zone,year,result.trial.map(c=>days-c[1]).join("/"),result.gain,result.lost,result.cityGain,result.cityLost);
 if(supported)result.digest=digest.digest("hex");
 results.push(result);
}
writeFileSync(new URL("../site/calendar/review/kulim.json",import.meta.url),JSON.stringify(results)+"\n");
