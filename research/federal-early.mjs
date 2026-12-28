// Private federal transcriptions in printed column order. No daily times in the site artifact.
import {readFileSync as read, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateJakimHistoricalZone,calculateJakimZoneEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const dir="test-data/private/swarm/jakim42/";
const solar=JSON.parse(read(dir+"solar.json"));
const pair=JSON.parse(read("site/calendar/review/zones.json")).WLY01.points;
const points=[...pair,[2+38/60+5.1/3600,101+37/60+35.6/3600]].map(([latitude,longitude])=>({latitude,longitude}));
const references=[
 ["Waktu_Solat_KL_2014.pdf","b79bf00c39504adb33f45bd3eaf3dc223f4890dfb2a6921befb713e33956ac83"],
 ["Waktu_Solat_WP_KLP_2015.pdf","891a895c89a4e032fcb6b0f60d703a1f165c5ff38b744e664ce2eb423832a4db"],
 ["Scan-Jadual-Waktu-Solat-2016.pdf","6e138440d2cb0de62b79c9311e679b9124ff5e8594e3df530c7085a1d5ed7329"],
 ["Takwim_Solat_KLP_2017.pdf","d889c02afaa3582560d789c635445765148d07c279e44d9ef6a0a8a597ef0b7c"]
];
const stats=()=>keys.map(()=>[0,0,0,0]);
const score=(a,x)=>a.forEach((_,n)=>a[n]+=+(Math.abs(x)<=n));
const minute=t=>{
 assert.match(t,/^(?:[01]\d|2[0-3]):[0-5]\d$/);
 return parseInt(t)*60+Number(t.slice(-2));
};
const output=references.map(([pdf,sha],i)=>{
 const year=2014+i,days=year===2016?366:365;
 const url="https://"+(year===2016?"www.":"")+"muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/"+pdf;
 const raw=read(dir+"wly"+String(year).slice(-2)+".csv");
 assert.equal(createHash("sha256").update(raw).digest("hex"),sha);
 const lines=raw.toString().trim().split("\n");
 assert.equal(lines.length,days);
 const physical=solar[year];
 assert.equal(physical.jpl.length,days);
 assert.equal(physical.clocks.length,days);
 const report={year,url,sha,days,count:year<2016?1:2,events:stats(),alternatives:[stats(),stats(),stats()],ephem:stats(),jpl:[0,0,0,0],maxSeconds:physical.seconds,misses:[],reminders:[]};
 const hash=createHash("sha256");
 for(const [index,line] of lines.entries()){
  const [date,imsak,...times]=line.split(",");
  assert.equal(Date.parse(date),Date.UTC(year,0,1+index));
  assert.equal(times.length,6);
  const target=times.map(minute);
  const delta=target[0]-minute(imsak);
  if(delta!==10)report.reminders.push([date,delta]);
  const events=calculateJakimHistoricalZone({zone:"WLY01",date});
  const clocks=keys.map(k=>events[k].time);
  hash.update([date,...clocks].join(",")+"\n");
  for(const [j,key] of keys.entries()){
   const diff=minute(clocks[j])-target[j];
   score(report.events[j],diff);
   const other=physical.clocks[index][j]-target[j];
   score(report.ephem[j],other);
   if(Math.abs(diff)>1||Math.abs(other)>1)report.misses.push({date,key,diff,other});
  }
  score(report.jpl,physical.jpl[index]-target[0]);
  for(const [j,stats] of report.alternatives.entries()){
   const refs=points.slice(0,j+1);
   const e=calculateJakimZoneEvents({date,points:refs});
   const start=Math.max(...refs.map(p=>Math.ceil(Math.floor(new SolarTime(new Date(date),p).hourAngle(-20,false)*3600)/60)+480));
   const values=[start,...keys.slice(1).map(k=>minute(e[k].time))];
   if(j+1===report.count)assert.deepEqual(values,clocks.map(minute));
   values.forEach((v,k)=>score(stats[k],v-target[k]));
  }
 }
 return {...report,digest:hash.digest("hex")};
});
writeFileSync("site/calendar/review/federal-early.json",JSON.stringify(output)+"\n");

// A previously published sentence compared two configurations without specifying the points.
const check=read("test-data/private/swarm/jakim27/WLY01-2018.json");
assert.equal(createHash("sha256").update(check).digest("hex"),"da8e0564a4b2cb2b32375b4ca655c6ae23863c219270c67e3c7c399b1abc10da");
const rows=JSON.parse(check).prayerTime;
assert.equal(rows.length,365);
const rise2018=[1,2].map(n=>rows.filter((row,i)=>{
 const date=new Date(Date.UTC(2018,0,i+1)).toISOString().slice(0,10);
 const rise=calculateJakimZoneEvents({date,points:points.slice(0,n)}).sunrise;
 return Math.abs(minute(row.syuruk.slice(0,5))-minute(rise.time))<=1;
}).length);
assert.deepEqual(rise2018,[175,365]);
