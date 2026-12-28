import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc} from "../dist/index.js";
import {createHash} from "node:crypto";
for(const [path,digest] of Object.entries({
 "king26/canada.json":"ab8a7634a40c86fa7111b2af68a5ca6a9e6c79e48db23e6845e27f19787e3ac1",
 "king26/icc-asr.json":"4def4a48dd9212e18c3f076b11b7ea27c7f4e61ab6d48b87a32fac1c330aeaa5",
 "isna26/icc.csv":"1e357c4d84f2af30b4145b1156330ccb840aee060acb35023b93cd9a1cdeb273",
 "isna26/columns.json":"d2e23582987499e074d16e2134b699f39ab572792c1533bc8f3964485016458c"
}))assert.equal(createHash("sha256").update(read(process.argv[2]+"/"+path)).digest("hex"),digest);
const digests={};
const load=p=>JSON.parse(read(process.argv[2]+"/"+p));
const dawn=read(process.argv[2]+"/isna26/icc.csv","utf8").trim().split("\n").map(l=>l.split(","));
const columns=load("isna26/columns.json"),asr=load("king26/icc-asr.json");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const report={keys,years:{}};
const older=load("king26/canada.json");
const m=s=>parseInt(s)*60+Number(s.slice(-2));
function record(site,date,times){
 const [latitude,longitude]=site==="ICC"?[43.52027,-79.65033]:[43.65332,-79.45448];
 const year=report.years[site+date.slice(0,4)]??={};
 for(const profile of ["isna","moonsighting","method-2","general-standard","method-0"]){
  const events=calc({date,latitude,longitude,timezone:"America/Toronto",method:profile==="isna"?"isna":"moonsighting",
    madhab:profile==="method-0"?"hanafi":"standard",moonsightingProfile:["general-standard","method-2","method-0"].includes(profile)?profile:undefined});
  if(profile==="general-standard"){
   const name=site+date.slice(0,4);
   (digests[name]??=createHash("sha256")).update([date,...keys.map(k=>events[k].time)].join(",")+"\n");
  }
  const data=year[profile]??=keys.map(()=>null);
  times.forEach((v,j)=>{
   if(!v)return;
   assert.match(v,/^\d\d?:[0-5]\d$/);
   const target=m(v)+(j>=2&&parseInt(v)<12?720:0);
   const gap=m(events[keys[j]].time)-target;
   const cell=data[j]??={n:0,hits:[0,0,0,0],min:Infinity,max:-Infinity};
   cell.n++;
   for(let i=0;i<4;i++)cell.hits[i]+=+(Math.abs(gap)<=i);
   cell.min=Math.min(cell.min,gap);cell.max=Math.max(cell.max,gap);
  });
 }
}
assert.equal(dawn.length,89);
assert.equal(new Set(dawn.map(v=>v[0])).size,89);
for(const [date,t] of dawn){
 if(!date.startsWith("2026"))continue;
 const i=(Date.parse(date)-Date.UTC(2026,1,18))/86400000;
 const [n,sr,noon,set,night]=columns[i];
 assert.equal(+n,i+1);
 assert.deepEqual(asr[i].slice(0,2),[sr,noon]);
 record("ICC",date,[t,sr,noon,asr[i][2],set,night]);
}
for(const [y,mo,d,count] of [[2024,2,11,30],[2025,2,1,29]]){
 const previous=load("isna26/jami"+y%100+".json");
 for(const site of ["Jami","ICC"]){
  const rows=older[site.toLowerCase()+y%100];
  assert.equal(rows.length,count);
  rows.forEach(([n,weekday,label,...values],i)=>{
   const date=new Date(Date.UTC(y,mo,d+i));
   const iso=date.toISOString().slice(0,10);
   assert.equal(+n,i+1);
   assert.equal(weekday,date.toUTCString().slice(0,3).toUpperCase());
   assert.equal(label,(date.getUTCMonth()===2?"MAR ":"APR ")+date.getUTCDate());
   if(site==="ICC")assert.equal(dawn.find(r=>r[0]===iso)[1],values[0]);
   else assert.deepEqual(previous[i].slice(1),[values[0],values[1],values[5]]);
   record(site,iso,values);
  });
 }
}
report.digests=Object.fromEntries(Object.entries(digests).map(([k,h])=>[k,h.digest("hex")]));
writeFileSync("site/calendar/review/canada-calendar.json",JSON.stringify(report,null,2)+"\n");
