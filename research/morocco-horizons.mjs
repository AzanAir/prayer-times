// Inputs: diagnostic morocco.jsonl, ministry December JS, GeoNames MA.txt, ministry October and November JS.
// See docs/regional-controls.md. Never load a provider file as executable JS.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import { calculatePrayerEvents as calc,fitMoroccoHorizon } from "../dist/index.js";
const [archive,december,geonames]=process.argv.slice(2);
const read=file=>readFileSync(file,"utf8");
const check=(file,digest)=>{
 const data=read(file);
 assert.equal(createHash("sha256").update(data).digest("hex"),digest);
 return data;
};
const table=JSON.parse(check(december,"6616d96c807331cfd1fb720b036b83d79b57c402f7dcc2ce8962afca1e388f69").match(/\.push\((.*)\);\s*$/)[1]);
assert.deepEqual([table.fuseau,table.annee,table.mois],["GMT",2026,12]);
const catalog=JSON.parse(read(new URL("../../location-catalog/locations.json",import.meta.url)))
 .filter(p=>p.countryCode==="MA");
const labels=new Map(catalog.map(p=>[p.id,p.city.split(" ·")[0]]));
const names=new Set(labels.values());
const places=check(geonames,"736a3d9b833d01fb34d0ad1663cc4c01df91ef53486dd83ad80aa4d20b1e4690")
 .split("\n").map(l=>l.split("\t")).filter(c=>c[6]==="P"&&/^(PPL|PPLC|PPLA[234]?)$/.test(c[7])&&+c[14]>=5000);
const samples=new Map();
for(const line of read(archive).trim().split("\n")){
 const {id,date,lat,lon,utc,diff}=JSON.parse(line);
 if(!samples.has(id))samples.set(id,[]);
 samples.get(id).push({date,latitude:lat,longitude:lon,ref:utc.map((v,i)=>v-diff[i])});
}
assert.equal(samples.size,15);
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const extra=new Map();
for(const v of table.villes){
 if(names.has(v.n))continue;
 const matches=places.filter(c=>c[3].split(",").includes(v.n));
 if(matches.length!==1)continue;
 const [c]=matches;
 assert.ok(!extra.has(c[0]));
 labels.set(c[0],v.n);
 extra.set(c[0],v.h.map((times,i)=>({date:"2026-12-"+String(i+1).padStart(2,"0"),
    latitude:+c[4],longitude:+c[5],ref:times.map(minute)})));
}
assert.equal(extra.size,25);
const months=[
 "426bec493cc934558c118051b443696734cba27ab4a1a2e7ebabccf117f62b3c",
 "17f3372351fc53c1bcf22d0bb32ffee5b0e13592c8e0950b6710a5150a63c9eb",
 "6616d96c807331cfd1fb720b036b83d79b57c402f7dcc2ce8962afca1e388f69"
].map((hash,i)=>{
 const text=check([process.argv[5],process.argv[6],december][i],hash);
 const m=JSON.parse(text.match(/\.push\((.*)\);\s*$/)[1]);
 assert.deepEqual([m.fuseau,m.annee,m.mois],["GMT",2026,i+10]);
 return m;
});
const all=new Map([...samples,...extra]);
for(const [id,rows] of all){
 const v=table.villes.filter(v=>v.n===labels.get(id));
 assert.equal(v.length,1,id);
 const {latitude,longitude}=rows[0];
 if(samples.has(id)){
  const location=catalog.find(p=>p.id===id);
  assert.deepEqual([latitude,longitude],[location.latitude,location.longitude]);
 }
 const series=months.flatMap(m=>{
  const city=m.villes.find(c=>c.c===v[0].c);
  assert.equal(city.n,v[0].n);
  assert.equal(city.h.length,m.mois===11?30:31);
  return city.h.map((times,i)=>({date:"2026-"+m.mois+"-"+String(i+1).padStart(2,"0"),latitude,longitude,ref:times.map(minute)}));
 });
 assert.deepEqual(series.slice(-rows.length),rows);
 all.set(id,series);
}
import {dip} from "./morocco-dip.mjs";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0]);
function study(id,list,training,expected){
 const events=empty(),baseline=empty();
 let days=0,lost=0,exactLost=0;
 for(const rows of list.values()){
   assert.equal(rows.length,expected);
   const fit=rows.slice(0,training);
   const mean=evening=>fit.reduce((n,r)=>n+dip(r,evening),0)/fit.length;
   const moroccoHorizon={east:mean(false),west:mean(true)};
   if(training===7){
     const fmt=m=>new Date(m*60000).toISOString().slice(11,16);
     const observations=fit.map(r=>({date:r.date,sunriseGMT:fmt(r.ref[1]),maghribGMT:fmt(r.ref[4])}));
     assert.deepEqual(fitMoroccoHorizon({latitude:fit[0].latitude,longitude:fit[0].longitude,observations}),moroccoHorizon);
   }
   for(const {ref,...point} of rows.slice(training)){
     assert.ok(point.date>fit.at(-1).date);
     const o={...point,method:"morocco",timezone:"Africa/Casablanca"};
     const old=calc(o),trial=calc({...o,moroccoHorizon});
     days++;
     for(const [i,key] of keys.entries()){
       if(i!==1&&i!==4)assert.deepEqual(old[key],trial[key]);
       const start=Date.parse(point.date)/60000;
       const before=old[key].utcMinute-start-ref[i],after=trial[key].utcMinute-start-ref[i];
       for(const [scores,d] of [[baseline,before],[events,after]]){
         scores[i][0]++;
         scores[i][1]+=+(d===0);
         scores[i][2]+=+(Math.abs(d)<=1);
       }
       lost+=+(Math.abs(before)<=1&&Math.abs(after)>1);
       exactLost+=+(before===0&&after!==0);
     }
   }
 }
 return {id,days,training,locations:list.size,events,baseline,lost,exactLost};
}
const results=[study("ma15",samples,31,92),study("ma25",extra,7,31),study("ma40",all,7,92)];
console.log(JSON.stringify(results));
writeFileSync(new URL("../site/calendar/review/morocco-horizons.json",import.meta.url),JSON.stringify(results)+"\n");
// Only switch one direction when all seven training clocks miss ±1 on the same side.
function compareWindow(start){
const profiles=["base","full","selective"].map(id=>({id,events:keys.map(()=>({counts:[0,0,0,0],loss:[0,0,0,0]}))}));
const switches=[];
for(const [id,series] of all){
 const rows=series.slice(start);
 const options=({ref,...point})=>({...point,method:"morocco",timezone:"Africa/Casablanca"});
 const error=(row,events,i)=>events[keys[i]].utcMinute-Date.parse(row.date)/60000-row.ref[i];
 const training=rows.slice(0,7);
 const use=keys.map((_,i)=>{
   if(i!==1&&i!==4)return false;
   const delta=training.map(r=>error(r,calc(options(r)),i));
   return delta.every(d=>d>1)||delta.every(d=>d< -1);
 });
 switches.push({id,east:use[1],west:use[4]});
 const fmt=m=>new Date(m*60000).toISOString().slice(11,16);
 const {latitude,longitude}=rows[0];
 const moroccoHorizon=fitMoroccoHorizon({latitude,longitude,observations:training.map(r=>({
    date:r.date,sunriseGMT:fmt(r.ref[1]),maghribGMT:fmt(r.ref[4])
 }))});
 for(const row of rows.slice(7)){
   const raw=calc(options(row)),fit=calc({...options(row),moroccoHorizon});
   keys.forEach((key,i)=>{
     const before=Math.abs(error(row,raw,i)),after=Math.abs(error(row,fit,i));
     [before,after,use[i]?after:before].forEach((value,k)=>{
       const {counts,loss}=profiles[k].events[i];
       for(let n=0;n<=3;n++){
         counts[n]+=+(value<=n);
         loss[n]+=+(before<=n&&value>n);
       }
     });
   });
 }
}
return {start:[...all.values()][0][start].date,days:(92-start-7)*all.size,profiles,switches};
}
writeFileSync(new URL("../site/calendar/review/morocco-selective.json",import.meta.url),
 JSON.stringify([0,31,61].map(compareWindow))+"\n");
if(process.argv.includes("--rolling")){
 const trials=Array.from({length:85},(_,i)=>{
   const {start,days,profiles}=compareWindow(i);
   const {events}=profiles.find(p=>p.id==="selective");
   return {start,days,sunrise:events[1],maghrib:events[4]};
 });
 writeFileSync(new URL("../site/calendar/review/morocco-rolling.json",import.meta.url),JSON.stringify(trials)+"\n");
}

// Independently refit from the seven observations for every prediction.
// Overlapping dates are sensitivity checks, never extra independent evidence.
if(process.argv.includes("--guard")||process.argv.includes("--extra")){
 const validation=process.argv.includes("--extra");
 const predictions=validation?new Map():all;
 if(validation){
  // Separate place-name controls, chosen after the 40-site rule was frozen.
  for(const [code,name,id,label] of [[3,"تيفلت","2528659","Tiflet"],[19,"مرتيل","2542987","Martil"],
    [103,"آزرو","2556464","Azrou"],[136,"ميدلت","2542227","Midelt"]]){
   const point=places.find(c=>c[0]===id);
   assert.equal(point[1],label);
   assert.equal(point[7],"PPLA3");
   assert.ok(!all.has(id)&&!new Set(labels.values()).has(name));
   predictions.set(id,months.flatMap(m=>{
    const v=m.villes.find(r=>r.c===code);
    assert.equal(v.n,name);
    assert.equal(v.h.length,m.mois===11?30:31);
    return v.h.map((times,i)=>({date:"2026-"+m.mois+"-"+String(i+1).padStart(2,"0"),
     latitude:+point[4],longitude:+point[5],ref:times.map(minute)}));
   }));
  }
 }
 if(process.argv.includes("--early")){
  const stats=[];
  for(const [id,rows] of predictions){
   const first=rows[0],moroccoHorizon={east:dip(first,false),west:dip(first,true)};
   const events=[1,4].map(i=>{
    const counts=[0,0,0,0],loss=[0,0,0,0];
    for(const [n,{ref,...point}] of rows.slice(0,7).entries()){
     const o={...point,method:"morocco",timezone:"Africa/Casablanca"};
     const key=keys[i],start=Date.parse(o.date)/60000;
     const raw=calc(o)[key].utcMinute-start;
     const solar=new SolarTime(new Date(o.date),o);
     const fitted=60*solar.hourAngle(-50/60-(i===1?moroccoHorizon.east:moroccoHorizon.west),i===4)+(i===1?-1:1.8);
     const value=n&&Math.abs(raw-fitted)>1?Math.round(fitted):raw;
     for(let k=0;k<4;k++){
      counts[k]+=+(Math.abs(value-ref[i])<=k);
      loss[k]+=+(Math.abs(value-ref[i])>k&&Math.abs(raw-ref[i])<=k);
     }
    }
    return {counts,loss};
   });
   stats.push({id,events});
  }
  writeFileSync(new URL("../site/calendar/review/morocco-first-"+predictions.size+".json",import.meta.url),JSON.stringify(stats)+"\n");
  process.exit(0);
 }
 const {calculateMoroccoTimetableTrial}=await import("../dist/index.js");
 const fmt=m=>new Date(m*60000).toISOString().slice(11,16);
 const windowStats=[],byCity=[];
 for(let start=0;start<85;start++){
  const empty=()=>keys.map(()=>({counts:[0,0,0,0],loss:[0,0,0,0],changed:0}));
  const events=empty(),baseline=empty();
  for(const [id,series] of predictions){
   const {latitude,longitude}=series[0];
   const observations=series.slice(start,start+7).map(r=>({
    date:r.date,sunriseGMT:fmt(r.ref[1]),maghribGMT:fmt(r.ref[4])
   }));
   const local=empty(),base=empty();
   for(const {date,ref} of series.slice(start+7)){
    const o={date,latitude,longitude};
    const normal=calc({...o,method:"morocco",timezone:"Africa/Casablanca"});
    const trial=calculateMoroccoTimetableTrial({...o,observations});
    keys.forEach((key,i)=>{
     const before=normal[key].utcMinute,after=trial[key].utcMinute;
     if(i!==1&&i!==4||before===after)assert.deepEqual(normal[key],trial[key]);
     else assert.equal(trial[key].estimated,true);
     const target=Date.parse(date)/60000+ref[i];
     for(const r of [events[i],local[i]])r.changed+=+(before!==after);
     for(let k=0;k<=3;k++){
      const prior=Math.abs(before-target)<=k,now=Math.abs(after-target)<=k;
      for(const r of [events[i],local[i]]){
       r.counts[k]+=+now;
       r.loss[k]+=+(prior&&!now);
      }
      for(const r of [baseline[i],base[i]])r.counts[k]+=+prior;
     }
    });
    assert.deepEqual(normal.imsak,trial.imsak);
   }
   if(!start)byCity.push({id,catalog:samples.has(id),baseline:base,events:local});
  }
  windowStats.push({start:predictions.values().next().value[start].date,days:(85-start)*predictions.size,events,baseline});
 }
 writeFileSync(new URL("../site/calendar/review/"+(validation?"morocco-extra":"morocco-guard")+".json",import.meta.url),JSON.stringify({windowStats,byCity})+"\n");
}
