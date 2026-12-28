import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { calculatePrayerEvents as calc, calculateTunisiaTimetableTrial as trial } from "../dist/index.js";

const rows=JSON.parse(readFileSync(process.argv[2],"utf8"));
const sites={gafsa:[34.421,8.787,"26TG9"],kairouan:[35.677,10.097,"6B3BY"],bizerte:[37.276,9.873,"JL2RS"]};
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0,0]);
const minutes=(schedule,date)=>keys.map(k=>{
 const e=schedule[k];
 assert.equal(e.dayOffset,0);
 return e.utcMinute-Date.parse(date)/60000+60;
});
const results=[];
for(const [site,[latitude,longitude,id]] of Object.entries(sites)){
 const point=catalog.find(c=>c.id===id);
 assert.equal(point.countryCode,"TN");
 for(const group of ["original","prior","new","verify"]){
  const sample=rows.filter(r=>r.site===site&&r.group===group);
  if(!sample.length)continue;
  const stats={site,id,group,days:sample.length,dates:sample.map(r=>r.date),
   sourceHash:createHash("sha256").update(JSON.stringify(sample.map(r=>[r.date,...r.refs]))).digest("hex"),
   base:empty(),catalog:empty(),trial:empty(),local:empty(),evening:empty(),riseSet:empty(),all:empty(),geometry:empty(),
   exactLoss:0,lost:0,gained:0,margin:[],outside:[]};
  for(const row of sample){
   const {date,refs}=row;
   const opts={method:"tunisia",date,timezone:"Africa/Tunis",latitude,longitude};
   const a=calc(opts),b=trial({site,date});
   assert.deepEqual(b.dhuhr,a.dhuhr);
   assert.deepEqual(b.asr,a.asr);
   assert.equal(b.fajr.utcMinute-b.imsak.utcMinute,10);
   const models={base:minutes(a,date),catalog:minutes(calc({...opts,...point}),date),trial:minutes(b,date),
    local:row.local,evening:row.evening,riseSet:row.riseSet,all:row.all,geometry:minutes(b,date)};
   stats.margin.push(row.margin);
   for(const [key,values] of Object.entries(models))values.forEach((v,i)=>{
    const error=v-(key==="geometry"?row.local:refs)[i];
    assert.ok(Number.isInteger(error));
    for(let n=0;n<4;n++)stats[key][i][n]+=Number(Math.abs(error)<=n);
    if(key!=="trial")return;
    const before=Math.abs(models.base[i]-refs[i]),after=Math.abs(error);
    stats.exactLoss+=Number(!before&&after!==0);
    stats.lost+=Number(before<=1&&after>1);
    stats.gained+=Number(before>1&&after<=1);
    if(after>1)stats.outside.push([date,keys[i],error]);
   });
  }
  results.push(stats);
  console.log(site,group,stats.days,stats.gained,stats.lost,stats.exactLoss,stats.outside,
   ["base","catalog","trial","local","riseSet","all","geometry"].map(k=>stats[k].reduce((s,c)=>s+c[1],0)),stats.margin);
 }
}
assert.equal(results.reduce((n,r)=>n+r.days,0),36);
writeFileSync(new URL("../site/calendar/review/tunisia-years.json",import.meta.url),JSON.stringify(results,null,2)+"\n");

// Replay the same 68 location-days. Keep partial Ramadan observations partial.
const original=readFileSync(process.argv[3],"utf8");
const source=JSON.parse(readFileSync(new URL("../site/calendar/review/tunisia-sites.json",import.meta.url)));
assert.equal(createHash("sha256").update(original).digest("hex"),source.digest);
const main={days:0,changedDays:0,base:empty(),trial:empty(),observed:keys.map(()=>0),lost:0,exactLost:0};
for(const line of original.trim().split("\n")){
 const [date,...fields]=line.split(",");
 const [name,lat,lon,timezone]=fields.slice(6);
 const site=name.slice(4).toLowerCase();
 const a=calc({method:"tunisia",date,latitude:+lat,longitude:+lon,timezone});
 let b=a;
 if(Object.hasOwn(sites,site)){
  assert.deepEqual(sites[site].slice(0,2),[+lat,+lon]);
  const match=rows.find(r=>r.group==="original"&&r.site===site&&r.date===date);
  assert.ok(match);
  assert.deepEqual(match.refs,fields.slice(0,6).map(t=>parseInt(t)*60+Number(t.slice(-2))));
  b=trial({site,date});
  main.changedDays++;
 }
 main.days++;
 const before=minutes(a,date),after=minutes(b,date);
 for(const [i,t] of fields.slice(0,6).entries()){
  if(t==="-")continue;
  const target=parseInt(t)*60+Number(t.slice(-2));
  main.observed[i]++;
  const d=Math.abs(before[i]-target),v=Math.abs(after[i]-target);
  main.lost+=Number(d<=1&&v>1);
  main.exactLost+=Number(d===0&&v!==0);
  for(let n=0;n<4;n++){
   main.base[i][n]+=Number(d<=n);
   main.trial[i][n]+=Number(v<=n);
  }
 }
}
assert.deepEqual(main.base.map(([x,w],i)=>[main.observed[i],x,w]),source.official.current);
assert.equal(main.changedDays,12);
console.log(main);
writeFileSync(new URL("../site/calendar/review/tunisia-mixed.json",import.meta.url),JSON.stringify(main,null,2)+"\n");
