import {readFileSync as read, writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {hash,records,points,unmatched} from "./mwl114-points.mjs";
import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {yearModel} from "./mwl51-model.mjs";
const bytes=read("test-data/private/swarm/mwl114/heights.json");
assert.equal(hash(bytes),"2b952fcc6a0a5ec166fc1133e9613ffa9a90441506d33b3bffc230517c50196a");
const heights=JSON.parse(bytes).results;
assert.equal(points.length,35);assert.equal(heights.length,points.length);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>[0,0,0,0];
const stats=()=>({n:0,base:empty(),trial:empty(),lost:empty(),gain:empty()});
const minute=t=>{assert.match(t,/^[*#]*[0-2]\d:[0-5]\d$/);return Number(t.slice(-5,-3))*60+Number(t.slice(-2))};
const diff=(a,b)=>Math.abs((Math.round(a)-b+3600)%1440-720);
function add(r,ref,a,b){
 r.n++;
 const x=diff(a,ref),y=diff(b,ref);
 for(let i=0;i<4;i++){
  r.base[i]+=+(x<=i);r.trial[i]+=+(y<=i);r.lost[i]+=+(x<=i&&y>i);r.gain[i]+=+(x>i&&y<=i);
 }
}
const regions={};
for(const [i,p] of points.entries()){
 const {latitude,longitude,timezone,country,code,name}=p;
 const {location,elevation,dataset}=heights[i];
 assert.equal(dataset,"srtm30m");assert.deepEqual(location,{lat:latitude,lng:longitude});
 const region=regions[code]??={url:"https://astronomycenter.net/"+country+".pdf",sha256:records[country].sha256,total:keys.map(stats),direct:stats(),marked:stats(),cities:[]};
 const {list,ratio}=yearModel(p,2010,elevation);
 const step=180/(6371*Math.PI),dlon=step/Math.cos(latitude*Math.PI/180);
 const probes=[[step,0],[-step,0],[0,dlon],[0,-dlon]].map(([dy,dx])=>yearModel({...p,latitude:latitude+dy,longitude:longitude+dx},2010,elevation).list);
 const forecast=createHash("sha256");
 const city={...p,elevation,ratio,events:keys.map(stats),afterMidnight:0,misses:[]};
 const rows=records[country].places[name];assert.equal(rows.length,365);
 for(const [j,[date,...raw]] of rows.entries()){
  const ms=Date.UTC(2010,0,j+1);assert.equal(new Date(ms).toISOString().slice(0,10),date);
  const base=calculatePrayerEvents({date,latitude,longitude,timezone,method:"mwl"});
  const offset=(code==="IE"?0:60)+(date>="2010-03-28"&&date<"2010-10-31"?60:0);
  const trial=list[j].map(v=>Math.round(v)+offset);
  const original=keys.map(k=>minute(base[k].time));
  forecast.update(JSON.stringify([date,original,trial]));
  for(const [k,t] of raw.entries()){
   for(const s of [city.events[k],region.total[k]])add(s,minute(t),original[k],trial[k]);
  }
  for(const k of [0,5]){
   const ref=minute(raw[k]),error=v=>(v-ref+3600)%1440-720;
   if(Math.abs(error(trial[k]))>3){
    const changes=probes.map(list=>Math.round(list[j][k])+offset-trial[k]).map(v=>(v+3600)%1440-720);
    city.misses.push({date,key:keys[k],base:error(original[k]),trial:error(trial[k]),mark:raw[k].slice(0,-5),changes});
   }
  }
  const clock=minute(raw[5]);
  if(clock<720)city.afterMidnight++;
  if(raw[5].includes("#"))add(region.marked,clock,original[5],trial[5]);
  else{
   const sun=new SolarTime(new Date(ms-(clock<720?86400000:0)),p);
   add(region.direct,clock,sun.hourAngle(-17,true)*60+offset,sun.hourAngle(-18,true)*60+offset);
  }
 }
 city.digest=forecast.digest("hex");
 region.cities.push(city);
}
for(const [k,r] of Object.entries(regions))console.log(k,r.cities.length,r.total.map(t=>[t.n,t.base[3],t.trial[3],t.lost[3]]),r.direct.n,r.direct.base[3],r.direct.trial[3],r.marked.n,r.marked.trial[3]);
write("site/calendar/review/mwl114.json",JSON.stringify({keys,heights:hash(bytes),unmatched,regions})+"\n");
