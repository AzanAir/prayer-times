import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculateJakimHistoricalZone,calculateJakimZoneEvents} from "../dist/index.js";
import zones from "../site/calendar/review/zones.json" with {type:"json"};
import sources from "./malaysia-years.json" with {type:"json"};
const [data,solar,archive]=process.argv.slice(2);
const save=(name,r)=>writeFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url),JSON.stringify(r,null,2)+"\n");
const observations=new Map(),dawn=new Map();
for(const line of readFileSync(solar,"utf8").trim().split("\n")){
 const [date,a,b]=line.split(",");
 if(date.startsWith("2019"))dawn.set(date+a,+b);
 else observations.set(date,[+a,+b]);
}
assert.equal(dawn.size,730);assert.equal(observations.size,2557);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const m=t=>parseInt(t)*60+Number(t.slice(3,5));
const round=s=>Math.ceil(Math.floor(s)/60);
const points=zone=>[...zones[zone].points,[2+38/60+5.1/3600,101+37/60+35.6/3600]].map(([latitude,longitude])=>({latitude,longitude}));
const west=points("WLY01")[0];
const records=[],noon=[];
function study(year,rows,url){
 const stats={year,url,days:rows.length};
 for(const [i,[date,target]] of rows.entries()){
  assert.equal(Date.parse(date),Date.UTC(year,0,i+1));
  const raw=new SolarTime(new Date(date),west).transit*3600+28800;
  const old=round(raw+60);
  const variants={original:old,sixtyFour:round(raw+64),guard:round(raw+63)};
  if(year>2019){
   const [jpl,ephem]=observations.get(date);
   variants.jpl=round(jpl+64);variants.ephem=round(ephem+64);
  }
  for(const [name,v] of Object.entries(variants)){
   const r=stats[name]??={exact:0,within:0,gain:0,loss:0};
   r.exact+=+(v===target);r.within+=+(Math.abs(v-target)<=1);
   r.gain+=+(old!==target&&v===target);r.loss+=+(old===target&&v!==target);
  }
 }
 noon.push(stats);
}
for(const [zone,start,sha] of [
 ["WLY01","2019-11-30","a6213fc3faa2df2dd62d700fe42e6fc6ccb121321c32b4773aa687ef16253cbd"],
 ["SGR01","2019-11-29","378fcb8b16ed7474f9b45e604be777ae4938f9ea24e2389983e1157b618a1dfe"]]){
 const bytes=readFileSync(archive+"/"+zone.slice(0,3).toLowerCase()+"19.json");
 assert.equal(createHash("sha256").update(bytes).digest("hex"),sha);
 const ref=JSON.parse(bytes);
 assert.equal(ref.zone,zone);assert.equal(ref.prayerTime.length,365);
 const counts=()=>keys.map(()=>[0,0,0,0]);
 const result={zone,start,sha,base:counts(),trial:counts(),jpl:[0,0],plusEight:[0,0],lost:0,exactLost:0};
 const hash=createHash("sha256"),rows=[];
 for(const [i,row] of ref.prayerTime.entries()){
  const day=new Date(Date.UTC(2019,0,i+1)),date=day.toISOString().slice(0,10);
  assert.equal(row.date,date.slice(-2)+"-"+'Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis'.split(" ")[day.getUTCMonth()]+"-2019");
  const baseline=calculateJakimZoneEvents({date,points:points(zone)});
  const trial=calculateJakimHistoricalZone({zone,date});
  hash.update([date,...keys.map(k=>trial[k].time)].join(",")+"\n");
  rows.push([date,m(row.dhuhr)]);
  for(const [j,key] of keys.entries()){
   const clock=row[key==="sunrise"?"syuruk":key];
   assert.match(clock,/^[0-2]\d:[0-5]\d:00$/);
   const v=m(clock),a=Math.abs(m(baseline[key].time)-v),b=Math.abs(m(trial[key].time)-v);
   result.lost+=+(a<=1&&b>1);result.exactLost+=+(a===0&&b!==0);
   for(let n=0;n<4;n++){result.base[j][n]+=+(a<=n);result.trial[j][n]+=+(b<=n);}
   if(j===0){
    const twenty=Math.max(...points(zone).map(p=>round(new SolarTime(day,p).hourAngle(-20,false)*3600)+480));
    for(let n=0;n<2;n++){
     result.jpl[n]+=+(Math.abs(Math.ceil(dawn.get(date+zone))-v)<=n);
     result.plusEight[n]+=+(Math.abs(twenty+8*(date>=start)-v)<=n);
    }
   }
  }
 }
 result.digest=hash.digest("hex");
 records.push(result);
 if(zone==="WLY01")study(2019,rows,"https://www.e-solat.gov.my/");
 else assert.equal(records[0].digest===result.digest,false);
}
for(let year=2020;year<=2026;year++){
 const name="wly"+year%100;
 const bytes=readFileSync(data+"/direct-"+name+".csv");
 assert.equal(createHash("sha256").update(bytes).digest("hex"),sources[name].digest);
 const rows=bytes.toString().trim().split(/\r?\n/).map(line=>{const [date,,,v]=line.split(",");return [date,+v]});
 study(year,rows,sources[name].url);
}
save("malaysia-2019",records);save("malaysia-noon",noon);
