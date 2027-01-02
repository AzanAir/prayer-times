import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync,readdirSync} from "node:fs";
import {calculateTunisiaTimetableTrial,createCatalogCalculator,calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";

const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const sites={INM:{latitude:34.421,longitude:8.787},"26TG9":{latitude:34.425,longitude:8.78417}};
const gafsa=JSON.parse(readFileSync("../location-catalog/locations.json")).find(r=>r.id==="26TG9");
assert.deepEqual([gafsa.latitude,gafsa.longitude,gafsa.timezone,gafsa.countryCode],[34.425,8.78417,"Africa/Tunis","TN"]);
const catalog=createCatalogCalculator([gafsa]);
const dip=Math.acos(6371000/(6371000+314))*180/Math.PI;
const minute=s=>{assert.match(s,/^([01]\d|2[0-3]):[0-5]\d$/);return +s.slice(0,2)*60 + +s.slice(3)};
const zero=()=>[0,0,0,0];
const read=file=>readFileSync("test-data/private/"+file,"utf8");
const studies={};
const seen=new Set();
function check(group,date,clocks){
 assert.ok(!seen.has(date)); seen.add(date);
 const row=studies[group]??={digest:createHash("sha256"),dates:[],sites:{}};
 row.digest.update(JSON.stringify([date,...clocks]));
 row.dates.push(date);
 for(const [id,p] of Object.entries(sites)){
  const records=row.sites[id]??=keys.map(()=>({n:0,base:zero(),trial:zero(),loss:zero(),gain:zero()}));
  const events=calculatePrayerEvents({...p,date,timezone:"Africa/Tunis",method:"tunisia"});
  const sun=new SolarTime(new Date(date),p);
  const values=keys.map((key,i)=>{
   const a=minute(events[key].time);

   const t=minute(clocks[i]);
   const c=["fajr","sunrise","maghrib","isha"].includes(key)?
    60+Math.round(60*sun.hourAngle(-(key==="maghrib"||key==="sunrise"?50/60:18)-dip,key==="maghrib"||key==="isha"))+(key==="maghrib"?2:0):a;
   const r=records[i];r.n++;
   for(let j=0;j<=3;j++){
    const before=Math.abs(a-t)<=j,after=Math.abs(c-t)<=j;
    r.base[j]+=+before;r.trial[j]+=+after;r.loss[j]+=+(before&&!after);r.gain[j]+=+(after&&!before);
   }
   return c;
  });
  if(id==="INM"){
   const actual=calculateTunisiaTimetableTrial({site:"gafsa",date});
   assert.deepEqual(keys.map(k=>minute(actual[k].time)),values);
   assert.equal(actual.imsak.utcMinute,actual.fajr.utcMinute-10);
  }
  if(id==="26TG9"){
   const actual=catalog(id,{date,method:"tunisia"});
   assert.deepEqual(keys.map(k=>minute(actual[k].time)),values);
   assert.equal(actual.imsak.utcMinute,actual.fajr.utcMinute-10);
  }
  assert.ok(values.every((v,i)=>v>(i?values[i-1]:10)&&v<1440));
 }
}
for(const line of read("0.5.0/tunisia/INM%20Gafsa.csv").trim().split(/\r?\n/).slice(1)){
 const [date,...clocks]=line.split(",");assert.equal(clocks.pop(),"0");assert.equal(clocks.length,6);
 check("original",date,clocks);
}
const prior="swarm/gafsa48/prior/";
function paired(group,date,r,s){
 for(const obj of [r,s])assert.deepEqual([obj.date,obj.gouvernorat.id,obj.delegation.id,obj.active,+obj.lat,+obj.lng],[date+" 00:00",365,638,true,34.421,8.787]);
 check(group,date,[r.sobh,s.lever,r.dhohr,r.aser,r.magreb,r.isha]);
}
for(const file of readdirSync("test-data/private/"+prior).sort().filter(f=>f.endsWith("-prayer.json"))){
 const date=file.slice(4,14);
 paired("prior",date,JSON.parse(read(prior+file)).data,JSON.parse(read(prior+file.replace("prayer","solar"))).data);
}
for(const [group,days] of Object.entries({seasonal:["03-20","06-21","09-23","12-21"],monthly:Array.from({length:12},(_,i)=>String(i+1).padStart(2,"0")+"-15")})){
 for(const day of days){
  const date="2027-"+day;
  const {data:r}=JSON.parse(read("swarm/"+(group==="monthly"?"gafsa48/":"atlas46/638-")+date+".json"));
  paired(group,date,r,JSON.parse(read("swarm/gafsa48/solar-"+date+".json")).data);
 }
}
for(const row of Object.values(studies))row.digest=row.digest.digest("hex");
writeFileSync("site/calendar/review/gafsa48.json",JSON.stringify({keys,sites,studies},null,2)+"\n");
