import pins from "./malaysia-2026-digests.json" with {type:"json"};
// Local archive only. One row per JAKIM area, including unmatched controls.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {writeFileSync,existsSync} from "node:fs";
import {calculatePrayerEvents,calculateJakimCatalogTrial,calculateJakimZoneEvents,calculateJakimHistoricalZone} from "../dist/index.js";
import refs from "./malaysia-jupem.json" with {type:"json"};
import ids from "./malaysia-ids.json" with {type:"json"};
const [dir,prior,selangor]=process.argv.slice(2);
const digest=b=>createHash("sha256").update(b).digest("hex");
import {readFileSync as read} from "node:fs";
const bytes=read(dir+"/district.json");
assert.equal(digest(bytes),"c0dae0a101ffcc0d8d4c3c760511cbad734f5821ee0a7332e19ae162fcbd1b9d");
const features=JSON.parse(bytes).features;
function contains(ring,x,y){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
 const [a,b]=ring[i],[c,d]=ring[j];
 if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
 }
 return inside;
}
function districts(p){
 return features.filter(({geometry:g})=>(g.type==="Polygon"?[g.coordinates]:g.coordinates).some(poly=>poly.every((ring,i)=>contains(ring,p.longitude,p.latitude)===(i===0)))).map(f=>f.id);
}
const catalog=JSON.parse(read(new URL("../../location-catalog/locations.json",import.meta.url)));
assert.equal(catalog.length,8490);
const places=catalog.filter(p=>p.countryCode==="MY");
assert.deepEqual(places.map(p=>p.id).sort(),Object.keys(ids).sort());
const fields=["fajr","syuruk","dhuhr","asr","maghrib","isha"];
const keys=fields.map(k=>k==="syuruk"?"sunrise":k);
const months="Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ");
const dms=([a,b,c])=>a+b/60+c/3600;
const clock=s=>parseInt(s)*60+Number(s.slice(3,5));
const empty=()=>keys.map(()=>[0,0,0]);
const score=(r,d)=>{r[0]++;r[1]+=+(d===0);r[2]+=+(Math.abs(d)<=1)};
const lines=path=>read(path,"utf8").trim().split(/\r?\n/).map(s=>s.split(","));
const out=[];
for(const [zone,z] of Object.entries(refs)){
 const trial=!["KDH02","KDH05"].includes(zone);
 const file="/"+zone+"-direct.json";
 const data=JSON.parse(read((existsSync(dir+file)?dir:prior)+file));
 assert.deepEqual([data.zone,data.status,data.periodType,data.prayerTime.length],[zone,"OK!","year",365]);
 const solar=lines(dir+"/solar-"+zone+".csv");
 assert.equal(solar.length,365);
 const state=zone.startsWith("SGR")?lines(selangor+"/"+(zone==="SGR01"?"direct-sgr26":"zone"+zone.at(-1)+"-26")+".csv"):null;
 const points=z.points.map(([a,b])=>({latitude:dms(a),longitude:dms(b)}));
 const group=places.filter(p=>ids[p.id].zone===zone).map(p=>{
  const ds=districts(p);
  assert.deepEqual(ds,[ids[p.id].district],p.id);
  return {id:p.id,name:p.city.split(" · ")[0],district:ds[0],baseline:empty(),gained:0,lost:0,exactLost:0};
 });
 const r={zone,page:z.page,trial,group,yearbook:empty(),events:empty(),geometry:empty(),misses:[],stateDifferences:[]};
 const normalized=data.prayerTime.map((source,j)=>{
  const day=new Date(Date.UTC(2026,0,j+1));
  const date=day.toISOString().slice(0,10);
  assert.equal(source.date,date.slice(-2)+"-"+months[day.getUTCMonth()]+"-2026");
  assert.equal(solar[j][0],date);
  const old=calculateJakimZoneEvents({date,points,jakimRegion:zone.startsWith("KTN")?"kelantan":undefined});
  const events=trial?calculateJakimHistoricalZone({zone,date}):old;
  const target=fields.map(k=>{
   assert.match(source[k],/^([01]\d|2[0-3]):[0-5]\d:00$/);
   return clock(source[k]);
  });
  const errors=keys.map((k,i)=>{
   assert.equal(events[k].dayOffset,0);
   const v=clock(events[k].time),d=v-target[i];
   const raw=Number(solar[j][i+1]);
   assert.ok(Number.isFinite(raw));
   score(r.yearbook[i],clock(old[k].time)-target[i]);
   score(r.events[i],d);
   score(r.geometry[i],v-(i===1?Math.floor(raw):Math.ceil(Math.floor(raw*60)/60)));
   if(Math.abs(d)>1)r.misses.push([date,k,d]);
   if(state){
    assert.equal(state[j][0],date);
    const diff=Number(state[j][i+1])-target[i];
    assert.ok(Number.isInteger(diff));
    if(diff)r.stateDifferences.push([date,k,diff]);
   }
   return d;
  });
  for(const g of group){
   const location=places.find(p=>p.id===g.id);
   const point=calculatePrayerEvents({...location,date,method:"jakim"});
   if(trial)assert.deepEqual(calculateJakimCatalogTrial({date,location}),{zone,events});
   else assert.throws(()=>calculateJakimCatalogTrial({date,location}),/Unsupported/);
   keys.forEach((k,i)=>{
    const a=clock(point[k].time)-target[i],b=errors[i];
    score(g.baseline[i],a);
    g.lost+=+(Math.abs(a)<=1&&Math.abs(b)>1);
    g.exactLost+=+(a===0&&b!==0);
    g.gained+=+(Math.abs(a)>1&&Math.abs(b)<=1);
   });
  }
  return [date,...fields.map(k=>source[k].slice(0,5))];
 });
 r.digest=digest(JSON.stringify(normalized));
 assert.equal(r.digest,pins[zone],zone);
 console.log(zone,r.misses.length,r.stateDifferences.length,r.geometry.map(e=>365-e[2]).join("/"),group.map(g=>g.id+"+"+g.gained+"-"+g.lost+"~"+g.exactLost).join(","));
 out.push(r);
}
assert.equal(out.length,29);
writeFileSync(new URL("../site/calendar/review/malaysia-catalog.json",import.meta.url),JSON.stringify(out)+"\n");
