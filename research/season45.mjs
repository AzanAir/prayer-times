// The ESA format includes Arabic am/pm markers. Run season45.py before this step.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
const file=readFileSync("test-data/private/swarm/season45/season.json","utf8");
const digest=createHash("sha256").update(file).digest("hex");
assert.equal(digest,"bbac0d496a7acb48d105249ea2f3975c49564d3bec38503ae23fef6ecdf2b7e3");
const entries=JSON.parse(file);
const point={latitude:30.079694,longitude:31.323437,timezone:"Africa/Cairo"};
const stored=JSON.parse(readFileSync("../location-catalog/locations.json","utf8")).find(x=>x.id==="35Z5Y");
for(const k of Object.keys(point))assert.equal(stored[k],point[k]);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0,0]);
const group=id=>({id,days:0,hits:empty(),physical:empty(),peakSeconds:keys.map(()=>0)});
const total=group("annual"),summer=group("summer"),standard=group("standard");
const rows=Array.from({length:12},(_,i)=>group(i+1));
const exceptions=[];
for(const [i,[date,target,reference]] of entries.entries()){
 assert.equal(date,new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10));
 const dst=date>="2027-04-30"&&date<="2027-10-28";
 const schedule=calculatePrayerEvents({date,...point,method:"egypt"});
 const bins=[total,dst?summer:standard,rows[Number(date.slice(5,7))-1]];
 for(const b of bins)b.days++;
 for(const [j,key] of keys.entries()){
  const e=schedule[key];
  const value=parseInt(e.time)*60+Number(e.time.slice(-2));
  assert.equal(e.utcMinute-Date.parse(date)/60000+(dst?180:120),value);
  assert.equal(e.estimated,false);
  const delta=value-target[j],other=Math.round(reference[j])-target[j];
  if(Math.abs(delta)>1||Math.abs(other)>1)exceptions.push({date,key,delta,other});
  for(const b of bins){
   for(let n=0;n<4;n++){
    b.hits[j][n]+=+(Math.abs(delta)<=n);
    b.physical[j][n]+=+(Math.abs(other)<=n);
   }
   b.peakSeconds[j]=Math.max(b.peakSeconds[j],+(60*Math.abs(reference[j]-value)).toFixed(3));
  }
 }
}
assert.equal(total.days,365);
console.log(digest,total,exceptions.length);
writeFileSync("site/calendar/review/season45.json",JSON.stringify({digest,total,summer,standard,rows,exceptions},null,2)+"\n");
