// Reuse the annual zone hashes. Do not count shared calendars as independent data.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculateJakimCatalogTrial,calculatePrayerEvents} from "../dist/index.js";
import ids from "./malaysia-ids.json" with {type:"json"};
import sources from "./malaysia-years.json" with {type:"json"};
const review=new URL("../site/calendar/review/",import.meta.url);
const json=name=>JSON.parse(readFileSync(new URL(name+".json",review)));
const zones=[...json("malaysia-annual25"),...json("malaysia-extra25")];
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
assert.equal(catalog.length,8490);
const points=catalog.filter(p=>p.countryCode==="MY");
assert.deepEqual(points.map(p=>p.id).sort(),Object.keys(ids).sort());
const fields=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=(path,hash)=>{
 const data=readFileSync(process.argv[2]+"/"+path,"utf8");
 assert.equal(createHash("sha256").update(data).digest("hex"),hash);
 return data;
};
const csv=s=>s.trim().split(/\r?\n/).map(line=>{
 const [date,...values]=line.split(",");
 assert.equal(values.length,6);
 return [date,...values.map(Number)];
});
const min=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
function api(zone,bytes){
 const data=JSON.parse(bytes);
 assert.deepEqual([data.zone,data.status,data.periodType,data.prayerTime.length],[zone,"OK!","duration",365]);
 return data.prayerTime.map((r,i)=>{
  const d=new Date(Date.UTC(2025,0,i+1)),date=d.toISOString().slice(0,10);
  assert.equal(r.date,[date.slice(-2),"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[d.getUTCMonth()],2025].join("-"));
  return [date,...fields.map(k=>min(r[k==="sunrise"?"syuruk":k]))];
 });
}
const paired=[],locations=[];
const secondaryHash="ec59241b7d93bd6dd352e091ec6e24b52bf59791d9fa8b2fced48af33c52c22b";
for(const {zone,digest,model,area} of zones){
 const file=({WLY02:"WLY02.csv",SGR02:"zone2-25.csv",SGR03:"zone3-25.csv"})[zone]??zone+".json";
 const bytes=read("annual25/"+file,digest);
 const rows=file.endsWith(".csv")?csv(bytes):api(zone,bytes);
 if(["SGR01","WLY01","SGR03"].includes(zone)){
  const tag=zone==="WLY01"?"wly25":"sgr25";
  const second=zone==="SGR03"?api(zone,read("catalog11/SGR03.json",secondaryHash)):
    csv(read("jakim/direct-"+tag+".csv",sources[tag].digest));
  assert.equal(second.length,365);
  const differences=[];
  for(const [i,[date,...clocks]] of second.entries()){
   assert.equal(rows[i][0],date);
   for(const [j,v] of clocks.entries()){
    if(v!==rows[i][j+1])differences.push([date,fields[j],v-rows[i][j+1]]);
   }
  }
  paired.push({zone,differences,secondDigest:zone==="SGR03"?secondaryHash:sources[tag].digest});
 }
 for(const location of points.filter(p=>ids[p.id].zone===zone)){
  const counts=()=>fields.map(()=>[0,0,0,0]);
  const r={id:location.id,zone,name:location.city.split(" · ")[0],city:counts(),trial:counts(),gain:0,lost:0,exactLost:0,misses:[]};
  const h=createHash("sha256");
  for(const [i,[date,...times]] of rows.entries()){
   assert.equal(date,new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10));
   const {zone:selected,events}=calculateJakimCatalogTrial({date,location});
   assert.equal(selected,zone);
   h.update([date,...fields.map(k=>events[k].time)].join(",")+"\n");
   const city=calculatePrayerEvents({...location,date,method:"jakim"});
   for(const [j,k] of fields.entries()){
    assert.equal(events[k].dayOffset,0);
    const a=Math.abs(min(city[k].time)-times[j]),b=Math.abs(min(events[k].time)-times[j]);
    for(let n=0;n<=3;n++){
     r.city[j][n]+=+(a<=n);r.trial[j][n]+=+(b<=n);
    }
    r.gain+=+(a>1&&b<=1);
    r.lost+=+(a<=1&&b>1);
    r.exactLost+=+(a===0&&b!==0);
    if(b>1)r.misses.push([date,k,a,b]);
   }
  }
  assert.equal(h.digest("hex"),model);
  assert.deepEqual(r.trial,area);
  locations.push(r);
 }
}
assert.equal(locations.length,29);
assert.equal(new Set(locations.map(p=>p.id)).size,29);
console.log(paired,locations.flatMap(r=>r.misses));
console.log(new Set(locations.map(r=>r.zone)).size,...["gain","lost","exactLost"].map(k=>locations.reduce((n,r)=>n+r[k],0)));
writeFileSync(new URL("malaysia-catalog25.json",review),JSON.stringify({paired,locations})+"\n");
