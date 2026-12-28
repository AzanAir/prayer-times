// Fixed before measuring KDH03/04/06. No published clock is an input to the prediction.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {explainPrayerEvents,calculateJakimZoneEvents} from "../dist/index.js";
import refs from "./malaysia-jupem.json" with {type:"json"};
import controls from "./kedah-controls.json" with {type:"json"};
const [dir,archive=dir]=process.argv.slice(2);
const csv=name=>readFileSync(dir+"/"+name+".csv","utf8").trim().split("\n").map(row=>row.split(","));
const minute=v=>parseInt(v)*60+Number(v.slice(3,5));
const dms=([d,m,s])=>d+m/60+s/3600;
const points=zone=>(controls[zone]??refs[zone]).points.map(([a,b])=>({latitude:dms(a),longitude:dms(b)}));
const months="Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ");
const seconds=(site,date)=>Math.max(...site.map(point=>explainPrayerEvents({...point,date,method:"jakim",timezone:"Asia/Kuala_Lumpur"}).details.asr.baseUtcMs/1000));
const pins={
  "KDH03": "cf383b538d60b93f6ffd7bf6f21cc0b7b1f79701ca0af307aee9703130be1480",
  "KDH04": "d70132d79c674e7ae28386d2b275e2a08d2c2a2270ce7bf983c789713bfef8bc",
  "KDH06": "4d90edcb9a0d81ae013547dc90078f66d862a3279164b4120423a481b8dc0b67"
};
const report=[];
for(const year of [2024,2026]){
 const daily=csv("kedah"+year);
 const solar=zone=>csv((year===2024?"solar24-":"solar-")+zone);
 const base=solar("KDH01");
 const raw=daily.map(([date])=>seconds(points("KDH01"),date));
 const computed=daily.map(([date])=>minute(calculateJakimZoneEvents({date,points:points("KDH01")}).asr.time));
 for(const zone of ["KDH02","KDH05",...(year===2026?Object.keys(controls):[])]){
  const own=solar(zone),maxima=new Map(),deltas=new Map();
  for(const [j,[date,hijri]] of daily.entries()){
   assert.equal(base[j][0],date);assert.equal(own[j][0],date);
   const id=hijri.slice(0,7);
   deltas.set(id,Math.max(deltas.get(id)??-Infinity,seconds(points(zone),date)-raw[j]));
   maxima.set(id,Math.max(maxima.get(id)??-Infinity,Number(own[j][4])-Number(base[j][4])));
  }
  assert.equal(maxima.size,13);
  const pred=daily.map(([,hijri],j)=>computed[j]+Math.round(maxima.get(hijri.slice(0,7))));
  const engine=daily.map(([,hijri],j)=>computed[j]+Math.round(deltas.get(hijri.slice(0,7))/60));
  assert.deepEqual(engine,pred,zone+" "+year);
  const control=Object.hasOwn(controls,zone);
  const r={zone,year,control,engine:[0,0,0],baseline:[0,0,0],trial:[0,0,0],gained:0,lost:0,exactLost:0,misses:[]};
  const source=control?JSON.parse(readFileSync(archive+"/"+zone+"-direct.json")):null;
  if(control){
   assert.deepEqual([source.zone,source.status,source.periodType,source.prayerTime.length],[zone,"OK!","year",365]);
   r.digest=createHash("sha256").update(JSON.stringify(source.prayerTime.map(v=>[v.date,v.hijri,v.asr]))).digest("hex");
   assert.equal(r.digest,pins[zone]);
  }
  for(const [j,[date,hijri,...values]] of daily.entries()){
   if(control){
    const row=source.prayerTime[j];
    assert.equal(row.date,date.slice(-2)+"-"+months[Number(date.slice(5,7))-1]+"-2026");
    assert.equal(row.hijri,hijri);
    assert.match(row.asr,/^1[567]:[0-5]\d:00$/);
   }
   const target=control?minute(source.prayerTime[j].asr):Number(values[zone==="KDH02"?9:15]);
   const a=minute(calculateJakimZoneEvents({date,points:points(zone)}).asr.time)-target;
   const b=pred[j]-target;
   for(const [score,d] of [[r.engine,engine[j]-target],[r.baseline,a],[r.trial,b]]){
    score[0]++;score[1]+=+(d===0);score[2]+=+(Math.abs(d)<=1);
   }
   r.gained+=+(Math.abs(a)>1&&Math.abs(b)<=1);
   r.lost+=+(Math.abs(a)<=1&&Math.abs(b)>1);
   r.exactLost+=+(a===0&&b!==0);
   if(Math.abs(b)>1)r.misses.push([date,a,b]);
  }
  report.push(r);
  console.log(zone,year,r.baseline,r.trial,r.gained,r.lost,r.engine);
 }
}
writeFileSync(new URL("../site/calendar/review/kedah-asr.json",import.meta.url),JSON.stringify(report)+"\n");
