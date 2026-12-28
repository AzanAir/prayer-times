// Offline sensitivity test, never a geocoder. Third-party fitted points and
// clocks may derive from the same printed times as our reference observations.
import {readFileSync as read, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {offsetResolver} from "../dist/timezone.js";
import {byCode} from "./continent-groups.mjs";
const [file,input,root]=process.argv.slice(2);
const bytes=read(file);
assert.equal(createHash("sha256").update(bytes).digest("hex"),"87667ca0643fbdda83382e071258731a515fd2cda31033b4618b1b0169a1e8b0");
const model=JSON.parse(bytes);
const links=new Map(),explicit=new Map();
for(const l of read(new URL("../../backend/cloudflare/prayer/scripts/catalog-29.tsv",import.meta.url),"utf8").trim().split(/\r?\n/).slice(1)){
 const [key,id]=l.split("\t");
 if(!links.has(id))links.set(id,[]);
 links.get(id).push(key);
}
for(const path of ["annual103/prior184","annual103/annual","annual103/quarantine/nuuk-partial","polar2027/annual"]){
 for(const {id,url} of JSON.parse(read(root+"/"+path+".json"))){
  const u=new URL(url);
  assert.equal(u.origin,"https://namazvakitleri.diyanet.gov.tr");
  const key=u.pathname.split("/")[2];
  assert.ok(links.get(id).includes(key),id);
  if(explicit.has(id))assert.equal(explicit.get(id),key);
  explicit.set(id,key);
 }
}
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const sites=new Map(),offsets=new Map();
function offset(zone,t){
 if(!offsets.has(zone))offsets.set(zone,offsetResolver(zone));
 return offsets.get(zone)(t);
}
const empty=()=>({within:keys.map(()=>0),exact:0,lost:0,gained:0,exactLost:0});
function add(s,ref,deltas){
 deltas.forEach((v,i)=>{
  assert.ok(Number.isInteger(v));
  const ok=Math.abs(v)<=1,before=Math.abs(ref[i])<=1;
  s.within[i]+=+ok;
  s.exact+=+(v===0);
  s.lost+=+(before&&!ok);
  s.gained+=+(!before&&ok);
  s.exactLost+=+(ref[i]===0&&v!==0);
 });
}
for(const line of read(input,"utf8").trim().split(/\r?\n/)){
 const {id,date,country,lat,lon,tz,utc,diff}=JSON.parse(line);
 const ids=links.get(id),key=explicit.get(id)??(ids.length===1?ids[0]:null);
 const p=model[key];
 if(!sites.has(id)){
  const s={id,key,region:byCode[country],days:0,base:empty()};
  if(p){
   const rad=Math.PI/180;
   const h=Math.sin((p.lat-lat)*rad/2)**2+Math.cos(lat*rad)*Math.cos(p.lat*rad)*Math.sin((p.lon-lon)*rad/2)**2;
   s.km=+(12742*Math.asin(Math.sqrt(h))).toFixed(2);
   s.point=empty();s.clock=empty();s.joint=empty();s.transfer=empty();s.shiftDays=0;
  }
  sites.set(id,s);
 }
 const s=sites.get(id);
 s.days++;
 add(s.base,diff,diff);
 if(!p)continue;
 const start=Date.parse(date)/60000;
 // Isolate point choice. Keep the engine's country policy and local clock.
 const ev=calculateDiyanetEstimate({date,countryCode:country,timezone:tz,latitude:p.lat,longitude:p.lon,
  diyanetProfile:"world",polar:"seasonal"});
 const noon=start+utc[2];
 const tableOffset=p.clock?p.clock.findLast(([d])=>d<=date)?.[1]:offset(p.tz,noon);
 assert.ok(Number.isInteger(tableOffset),id);
 const delta=tableOffset-offset(tz,noon);
 s.shiftDays+=+(delta!==0);
 const point=keys.map((k,i)=>diff[i]+ev[k].utcMinute-start-utc[i]);
 add(s.point,diff,point);
 add(s.clock,diff,diff.map(v=>v+delta));
 add(s.joint,diff,point.map(v=>v+delta));
 // Solar noon changes by four minutes per degree of longitude. Test whether a
 // clock shift accompanies a displaced point. Never read a printed clock to
 // decide which shift to use. Quarter-hours admit fractional civil zones.
 const transport=delta+15*Math.round(4*(lon-p.lon)/15);
 add(s.transfer,diff,diff.map(v=>v+transport));
}
assert.equal(sites.size,750);
const rows=[...sites.values()];
assert.equal(rows.reduce((n,r)=>n+r.days,0),273587);
for(const region of ["AS","OC","world"]){
 const a=rows.filter(s=>s.point&&(region==="world"||s.region===region));
 console.log(region,a.length,a.reduce((n,r)=>n+r.days,0));
 for(const k of ["base","point","clock","joint","transfer"]){
  const sum=f=>a.reduce((n,r)=>n+f(r[k]),0);
  console.log(k,keys.map((_,i)=>sum(v=>v.within[i])).join("/"),sum(v=>v.gained),sum(v=>v.lost),sum(v=>v.exactLost));
 }
}
writeFileSync(new URL("../site/calendar/review/table-points.json",import.meta.url),JSON.stringify(rows)+"\n");
