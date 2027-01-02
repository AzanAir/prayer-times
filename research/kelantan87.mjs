import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateJakimZoneEvents,calculateJakimHistoricalZone} from "../dist/index.js";
import archives from "../site/calendar/review/kelantan66.json" with {type:"json"};
const dir="test-data/private/swarm/kelantan87/";
const solar=JSON.parse(readFileSync(dir+"de421.json"));
const hash=b=>createHash("sha256").update(b).digest("hex");
const min=s=>{
 assert.match(s,/^([01]\d|2[0-3]):[0-5]\d(:00)?$/);
 return parseInt(s)*60+Number(s.slice(3,5));
};
const output=[];
for(const [zone,sha256] of [["KTN01","c5bab5f4ffd6801d9b6d7664ae5bd3ca87df286bab0611d5f0042dc61c8d217f"],["KTN02","5f2b68827c9d2d512ea7edcc58853b44a1487db1c0d26e8d223d55c66af34a13"]]){
 const old=archives.find(r=>r.zone===zone&&r.year===2021);
 const csv=readFileSync("test-data/private/0.5.0/additional/jakim/"+zone+"/2021.csv","utf8");
 assert.equal(hash(csv),old.sha256);
 const lines=csv.trim().split(/\r?\n/);
 assert.equal(lines.shift(),"date,fajr,sunrise,dhuhr,asr,maghrib,isha");
 const raw=readFileSync(dir+zone+".json");
 assert.equal(hash(raw),sha256);
 const data=JSON.parse(raw);
 assert.deepEqual([data.status,data.zone,data.periodType,data.prayerTime.length,lines.length],["OK!",zone,"duration",365,365]);
 const events=["fajr","sunrise","dhuhr","asr","maghrib","isha"].map(key=>({key,counts:[0,0,0,0],solar:[0,0,0,0],max:0}));
 const row={zone,year:2021,sha256,archive:old.sha256,events,outliers:[]};
 const digest=createHash("sha256");
 const [latitude,longitude]=old.station;
 for(const [i,s] of data.prayerTime.entries()){
  const d=new Date(Date.UTC(2021,0,i+1)),date=d.toISOString().slice(0,10);
  assert.equal(s.date,date.slice(-2)+"-"+"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[d.getUTCMonth()]+"-2021");
  assert.equal(s.day,d.toLocaleDateString("en-GB",{timeZone:"UTC",weekday:"long"}));
  const values=events.map(({key})=>s[key==="sunrise"?"syuruk":key]);
  assert.equal([date,...values.map(t=>t.slice(0,5))].join(","),lines[i]);
  const station=calculateJakimZoneEvents({date,points:[{latitude,longitude}],jakimRegion:"kelantan"});
  if(!process.argv.includes("--preview"))assert.deepEqual(calculateJakimHistoricalZone({zone,date}),station);
  digest.update(JSON.stringify(station));
  const clocks=values.map(min);
  for(const [j,e] of events.entries()){
   const value=min(station[e.key].time);
   const delta=value-clocks[j],independent=Math.abs(value-solar[zone][e.key][i]);
   for(let k=Math.abs(delta);k<=3;k++)e.counts[k]++;
   for(let k=independent;k<=3;k++)e.solar[k]++;
   e.max=Math.max(e.max,independent);
   if(Math.abs(delta)>1){
    const conflict=clocks[j]<=clocks[j-1]||clocks[j]>=clocks[j+1];
    const reminder=e.key==="fajr"&&min(s.imsak)===clocks[j];
    row.outliers.push({date,key:e.key,delta,conflict,reminder});
   }
  }
 }
 row.digest=digest.digest("hex");
 output.push(row);
 console.log(zone,events.map(e=>[e.key,e.counts,e.solar[1],e.max]),row.outliers.filter(v=>!v.conflict));
}
if(!process.argv.includes("--preview"))writeFileSync("site/calendar/review/kelantan87.json",JSON.stringify(output,null,2)+"\n");
