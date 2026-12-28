// Offline only. Inputs and transcription format are documented in research/calendar-audit.md.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { calculatePrayerEvents, calculateDiyanetEstimate, methods } from "../dist/index.js";
import points from "./study-points.json" with {type:"json"};
import { calendarPoint, publisherSites } from "./calendar-point.mjs";
import {verifyStarts} from "./isna-columns.mjs";
const diagnostic=[];
const [method,folder,catalog,diagnosticPath]=process.argv.slice(2);
assert.ok([...methods,"diyanet"].includes(method));
const read=file=>JSON.parse(readFileSync(file,"utf8"));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const hist=keys.map(()=>({}));
const publisher=publisherSites[method];
const cityHist=publisher?keys.map(()=>({})):null;
const variant=["moonsighting","singapore"].includes(method) ? keys.map(()=>({})) : null;
const sites=new Map();
const ids=new Set(),dates=new Set(),pairs=new Set();
function minute(s){
  assert.match(s,/^(?:[01]?\d|2[0-3]):[0-5]\d$/);
  return parseInt(s,10)*60+Number(s.slice(-2));
}
function add(point,id,date,row,madhab="standard"){
  assert.equal(row.length,6);
  assert.ok(id && !pairs.has(id+":"+date));
  pairs.add(id+":"+date); ids.add(id); dates.add(date);
  const events=method==="diyanet" ?
    calculateDiyanetEstimate({...point,date,diyanetProfile:"world",polar:"seasonal"}) :
    calculatePrayerEvents({...point,date,method,madhab,ramadanNight:false});
  if(diagnosticPath) diagnostic.push(JSON.stringify({
    id,date,lat:point.latitude,lon:point.longitude,tz:point.timezone,country:point.countryCode,
    diff:row.map((v,i)=>v==="-"?null:(minute(events[keys[i]].time)-minute(v)+2160)%1440-720),
    utc:keys.map(k=>events[k].utcMinute-Date.parse(date)/60000),estimated:keys.map(k=>events[k].estimated)
  }));
  const alternative=variant && calculatePrayerEvents({...point,date,method,madhab,...(method==="moonsighting"?{moonsightingProfile:"method-2"}:{singaporeProfile:"upward"})});
  for (const [i,key] of keys.entries()){
    if(row[i]==="-" && method!=="diyanet") continue;
    const delta=(minute(events[key].time)-minute(row[i])+2160)%1440-720;
    hist[i][delta]=(hist[i][delta]??0)+1;
    if(variant){
      const difference=(minute(alternative[key].time)-minute(row[i])+2160)%1440-720;
      variant[i][difference]=(variant[i][difference]??0)+1;
    }
  }
}
if(method==="diyanet"){
  const byId=new Map(read(catalog).map(p=>[p.id,p]));
  const seen=new Map();
  for(const name of ["docs-next/controls","docs-next/valid","annual103/prior184","annual103/annual","annual103/quarantine/nuuk-partial","polar2027/annual"]){
    for(const entry of read(join(folder,name+".json"))){
      const {id,days}=entry;
      if(seen.has(id)){assert.deepEqual(seen.get(id),days);continue;}
      seen.set(id,days);
      const point=calendarPoint(byId,entry);
      assert.equal(days.length,id==="7PA24"?308:id==="ETBMX"?259:365);
      for(const [date,...times] of days){
        assert.match(date,/^2027-/);
        add(point,id,date,times);
      }
    }
  }
  assert.equal(ids.size,750);
  assert.equal(pairs.size,273587);
}else{
  const path=join(folder,method+".csv");
  const names=new Map(read(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p.city]));
  const lines=readFileSync(path,"utf8").trim().split(/\r?\n/);
  if(method==="isna")verifyStarts("kingston",lines.map(line=>{
    const [date,...fields]=line.split(",");
    return [date,...fields.slice(0,6).map(minute)];
  }));
  for(const line of lines){
    const [date,...fields]=line.split(",");
    const [id,lat,lon,tz]=fields.slice(6);
    assert.ok(fields.length===6||fields.length===10);
    const city=id?{latitude:+lat,longitude:+lon,timezone:tz}:points[method];
    const point=publisher??city;
    if(publisher){
      assert.equal(city.timezone,publisher.timezone);
      assert.equal(id??points[method].id,method==="isna"?"Kingston":"5ZFPR");
      const original=calculatePrayerEvents({...city,date,method});
      for (const [i,k] of keys.entries()){
        const delta=(minute(original[k].time)-minute(fields[i])+2160)%1440-720;
        cityHist[i][delta]=(cityHist[i][delta]??0)+1;
      }
    }
    const key=publisher?.id??id??points[method].id;
    const site=[key,names.get(key)||key,point.latitude,point.longitude,point.timezone];
    if(sites.has(key))assert.deepEqual(sites.get(key),site);
    sites.set(key,site);
    add(point,key,date,fields.slice(0,6),method==="karachi"?"hanafi":"standard");
  }
}
const ordered=[...dates].sort();
const data={locations:ids.size,days:pairs.size,start:ordered[0],end:ordered.at(-1),...(sites.size?{points:[...sites.values()]}:{}),hist,...(publisher?{cityHist,pointSource:publisher.source}:{}),...(variant?{[method==="moonsighting"?"method2":"upward"]:variant}:{})};
console.log(method,data.days,hist.map(row=>[Object.values(row).reduce((a,b)=>a+b,0),row[0]??0,Object.keys(row).length?Math.max(...Object.keys(row).map(Math.abs)):null]));
writeFileSync(new URL("../site/calendar/"+method+".json",import.meta.url),JSON.stringify(data,null,2)+"\n");

if(diagnosticPath)writeFileSync(diagnosticPath,diagnostic.join("\n")+"\n");
