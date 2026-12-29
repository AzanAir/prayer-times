import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const file=readFileSync("test-data/private/swarm/west45/west.json","utf8");
assert.equal(createHash("sha256").update(file).digest("hex"),"ef2888c2c2865f8adb07391d0858197e9f97212389e8aa4c25c05b713afc08b7");
const points=new Map(JSON.parse(readFileSync("../location-catalog/locations.json")).map(p=>[p.id,p]));
const fields=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>[0,0,0,0];
const rows={},control={};
for(const [id,date,target,reference] of JSON.parse(file)){
 const p=points.get(id);
 const year=Number(date.slice(0,4));
 const r=(year===2027?rows:control)[id]??={days:0,name:p.city.split(" ·")[0],hits:fields.map(empty),physical:empty(),trial:empty(),loss:empty(),outside:0,peak:0,safe:empty(),safeLoss:empty(),safePeak:0};
 assert.equal(date,new Date(Date.UTC(year,0,1+r.days++)).toISOString().slice(0,10));
 const result=calculatePrayerEvents({...p,date,method:"portugal"});
 const values=fields.map(k=>parseInt(result[k].time)*60+Number(result[k].time.slice(-2)));
 const sun=new SolarTime(new Date(date),p);
 const offset=values[0]-result.fajr.utcMinute+Date.parse(date)/60000;
 const dawn=sun.hourAngle(-18,false)*60;
 const mirror=Math.ceil(60*(2*sun.transit-sun.hourAngle(-18,true)));
 const trial=Math.max(Math.ceil(dawn-1),Math.min(Math.floor(dawn+1),mirror))+offset;
 assert.equal(Math.round(dawn)+offset,values[0]);
 assert.equal(values[5]-values[4],77);
 const safe=Math.max(values[0],Math.min(Math.floor(dawn+55/60),mirror)+offset);
 r.safePeak=Math.max(r.safePeak,+(Math.abs(safe-reference)*60).toFixed(3));
 const distance=Math.abs(trial-reference)*60;
 r.outside+=+(distance>60);
 r.peak=Math.max(r.peak,+distance.toFixed(3));
 for(let d=0;d<4;d++){
  for(const [j,value] of values.entries())r.hits[j][d]+=+(Math.abs(value-target[j])<=d);
  r.physical[d]+=+(Math.abs(Math.round(reference)-target[0])<=d);
  const matched=Math.abs(trial-target[0])<=d;
  r.trial[d]+=+matched;
  r.safe[d]+=+(Math.abs(safe-target[0])<=d);
  r.safeLoss[d]+=+(Math.abs(safe-target[0])>d&&Math.abs(values[0]-target[0])<=d);
  r.loss[d]+=+(!matched&&Math.abs(values[0]-target[0])<=d);
 }
}
for(const r of Object.values(control))console.log(r.name,r.hits.map(v=>v[1]),r.trial,r.loss,r.outside,r.peak,r.safe,r.safeLoss,r.safePeak);
writeFileSync("site/calendar/review/west45.json",JSON.stringify({rows,control},null,2)+"\n");
