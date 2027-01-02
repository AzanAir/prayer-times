import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {missingModelDawn} from "../dist/turkey.js";

const folder="test-data/private/0.5.0/",dest="site/calendar/review/";
const sha=b=>createHash("sha256").update(b).digest("hex");
const read=(p,hash)=>{
 const bytes=readFileSync(folder+p);
 if(hash)assert.equal(sha(bytes),hash);
 return bytes.toString().trim();
};
const {sites}=JSON.parse(readFileSync(dest+"marl-solar62.json"));
const {events,methods}=JSON.parse(read("manifest.json"));
const de=JSON.parse(read("diyanet/manifest.json",methods.diyanet.sha256)).entries.filter(r=>r.point.countryCode==="DE");
assert.equal(de.length,39);
const first=Date.UTC(2027,0,1)/86400000;
function compute([latitude,longitude]){
 let onset=null;
 const values=Array.from({length:365},(_,i)=>{
  const date=new Date((first+i)*86400000).toISOString().slice(0,10);
  if(!onset&&missingModelDawn(first+i,latitude,longitude))onset=date;
  const r=calculateDiyanetEstimate({date,latitude,longitude,timezone:"Europe/Berlin",countryCode:"DE",diyanetProfile:"world",polar:"seasonal"});
  return events.map(k=>{
   assert.equal(r[k].dayOffset,0);
   return minute(r[k].time);
  });
 });
 return {onset,values};
}
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
function observations(p,file,sha256){
 assert.equal(p.timezone,"Europe/Berlin");
 const obs=read("diyanet/"+file,sha256).split(/\r?\n/).slice(1).map((line,i)=>{
  const [date,...fields]=line.split(",");
  assert.equal(date,new Date((first+i)*86400000).toISOString().slice(0,10));
  assert.equal(fields.pop(),"0");
  assert.equal(fields.length,6);
  return fields.map(minute);
 });
 assert.equal(obs.length,365);
 return obs;
}
export {compute,observations,de,events,sites,dest};
