import assert from "node:assert/strict";
import {readFileSync as read, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {calculateJakimHistoricalZone,calculateJakim2027Trial} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import districts from "./selangor-2027.json" with {type:"json"};
const review=name=>new URL("../site/calendar/review/"+name+".json",import.meta.url);
const file=name=>read(process.argv[2]+"/"+name+".csv","utf8").trim().split(/\r?\n/);
const physical=new Map(file("malaysia-dawn").map(l=>{
 const [area,date,sec]=l.split(",");
 return [area+date,Number(sec)];
}));
const zones=JSON.parse(read(review("zones")));
const points=Object.fromEntries(districts.map(d=>[d.area,d.points]));
const history=Object.fromEntries(["WLY01","SGR01"].map(zone=>[zone,[...zones[zone].points,[2+38/60+5.1/3600,101+37/60+35.6/3600]]]));
history.SGR02=[[3+49/60,100+49/60],points["sabak-bernam"][1],points["kuala-selangor"][1]];
history.SGR03=[[3+1/60,101+15/60],points.klang[1],points["kuala-langat"][1]];
points.WLY01=[[3.15534,101.61347],[3.19142,101.75872],[2.89906,101.65841],[2.92907,101.73129]];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const rows=[];
const digest=createHash("sha256");
for(const year of [2025,2026,2027]){
 for(const [area,pairs] of Object.entries(year===2027?points:history)){
  const name=({WLY01:"wly",SGR01:"sgr",SGR02:"zone2-",SGR03:"zone3-"})[area];
  const lines=file(name?name+year%100:area);
  assert.equal(lines.length,365);
  const study={year,area,tests:{}};
  for(const [i,l] of lines.entries()){
   const values=l.split(",");
   const labelled=area==="WLY01"||area==="SGR01";
   if(labelled)assert.equal(values.shift(),area);
   const date=values.shift(),printed=labelled?minute(values[0]):Number(values[0]);
   assert.equal(date,new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10));
   digest.update([area,date,printed].join(",")+"\n");
   const e=year===2027?calculateJakim2027Trial({date,area}):calculateJakimHistoricalZone({date,zone:area});
   const base=minute(e.fajr.time);
   const sol=pairs.map(([latitude,longitude])=>new SolarTime(new Date(date),{latitude,longitude}));
   const latest=angle=>Math.max(...sol.map(s=>s.hourAngle(-angle,false)*60+480));
   const actual=latest(18),check=physical.get(area+date);
   assert.ok(Number.isFinite(check)&&Math.abs(actual*60-check)<15);
   assert.equal(Math.ceil(Math.floor(actual*60)/60),base);
   if(Math.abs(base-printed)>1){
    const delay=(check-printed*60);
    assert.ok(delay>60&&delay<120);
    (study.misses??=[]).push({date,printed,base,secondsAfterPrinted:Number(delay.toFixed(2))});
   }
   for(const [key,value] of Object.entries({base,ceiling:Math.ceil(actual),nearest:Math.round(actual),floor:Math.floor(actual),old8:Math.ceil(latest(20))+8})){
    const d=value-printed;
    const r=study.tests[key]??={exact:0,within:0,early:0,overMinuteEarly:0,lost:0,exactLost:0};
    r.exact+=+(d===0);r.within+=+(Math.abs(d)<=1);
    r.early+=+(value*60<check);
    r.overMinuteEarly+=+(value*60<check-60);
    r.lost+=+(Math.abs(base-printed)<=1&&Math.abs(d)>1);
    r.exactLost+=+(base===printed&&d!==0);
   }
  }
  rows.push(study);
 }
}
assert.equal(physical.size,rows.length*365);
const hash=digest.digest("hex");
assert.equal(hash,"1c700a23f61a068db01e54e5206f07c6508b8b4eb42f0be411f28e6ea17812c4");
writeFileSync(review("malaysia-dawn"),JSON.stringify({hash,rows})+"\n");
