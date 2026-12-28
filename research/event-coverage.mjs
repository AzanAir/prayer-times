// Inputs are the private diagnostics from calendar-audit.mjs. Only publish counts.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {byCode} from "./continent-groups.mjs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const dir=new URL("../site/calendar/review/",import.meta.url);
const file=name=>readFileSync(join(process.argv[2],name),"utf8").trim().split(/\r?\n/);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const groups={},countries={},seen=new Set();
function bucket(code){
 return {code,locations:new Set(),catalog:0,countries:new Set(),days:0,events:keys.map(()=>[0,0,0])};
}
function targets(code){
 const region=byCode[code];
 assert.ok(region,code);
 return [["world",region,...(["SA","NA"].includes(region)?["americas"]:[]),...(["TR","DE"].includes(code)?["auto"]:[])].map(k=>groups[k]??=bucket(k)),countries[code]??=bucket(code)].flat();
}
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
const ids=new Map(catalog.map(p=>[p.id,p.countryCode]));
for(const p of catalog)for(const b of targets(p.countryCode))b.catalog++;
function add(b,id,country,diff){
 b.days++;b.locations.add(id);b.countries.add(country);
 assert.equal(diff.length,6);
 diff.forEach((v,i)=>{
  assert.ok(Number.isInteger(v));
  b.events[i][0]++;
  b.events[i][1]+=+(v===0);
  b.events[i][2]+=+(Math.abs(v)<=1);
 });
}
for(const line of file("diyanet.jsonl")){
 const {id,date,country,diff}=JSON.parse(line);
 assert.equal(ids.get(id),country);
 assert.ok(/^2027-/.test(date)&&!seen.has(id+date));seen.add(id+date);
 for(const b of targets(country))add(b,id,country,diff);
}
function finish(b){
 b.locations=b.locations.size;b.countries=b.countries.size;
 b.missing=b.locations*365-b.days;
 assert.ok(b.missing>=0);
 return b;
}
for(const b of [...Object.values(groups),...Object.values(countries)])finish(b);
assert.equal(groups.world.days,273587);
assert.equal(groups.world.locations,750);
assert.equal(groups.world.events.reduce((s,e)=>s+e[2],0),1599745);
assert.equal(groups.world.catalog,8490);
const trials={};
function check(name,method,date,lat,lon,tz,ref){
 const opts={method,date,latitude:lat,longitude:lon,timezone:tz};
 const base=calc({...opts,regionalProfile:method==="algeria"?"algeria-sunset":"tunisia-solar"}),preview=calc({...opts,regionalProfile:method==="tunisia"?"tunisia-2":"algeria-3"});
 const t=trials[name]??={n:0,base:0,preview:0,lost:0};
 for(const k of keys)if(k!=="maghrib")assert.deepEqual(base[k],preview[k]);
 const ok=e=>Math.abs(e.maghrib.utcMinute-Date.parse(date)/60000-ref)<=1;
 t.n++;t.base+=+ok(base);t.preview+=+ok(preview);t.lost+=+(ok(base)&&!ok(preview));
}
for(const method of ["algeria","tunisia"])for(const line of file(method+".jsonl")){
 const {date,lat,lon,tz,utc,diff}=JSON.parse(line);
 check(method,method,date,lat,lon,tz,utc[4]-diff[4]);
}
const winter=new Set();
for(const line of readFileSync(process.argv[3],"utf8").trim().split(/\r?\n/)){
 const [date,,,,,maghrib,,city,lat,lon,tz]=line.split(",");
 assert.ok(!winter.has(date+city));winter.add(date+city);
 check(city,"algeria",date,+lat,+lon,tz,parseInt(maghrib)*60+Number(maghrib.slice(-2))-60);
}
const result={groups,countries,trials};
writeFileSync(new URL("coverage.json",dir),JSON.stringify(result)+"\n");
for(const b of [...Object.values(groups),countries.TR,countries.US])console.log(b.code,b.locations,b.catalog,b.days,b.missing,b.events.map(e=>(e[2]*100/e[0]).toFixed(2)).join(" "));
console.log(trials);
