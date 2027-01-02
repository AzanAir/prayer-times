// Fixed candidate coordinates from published station and village records. No fitting.
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateJakimHistoricalZone,calculateJakim2027Trial,calculatePrayerEvents} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const zones=["KTN01","KTN02"];
const point=[4+57/60,101+30/60];
const village=[4+57/60+21.9/3600,101+30/60+19.4/3600];
const dir="site/calendar/review/";
const archived=JSON.parse(read(dir+"kelantan-years.json"));
const summary=JSON.parse(read(dir+"kelantan48.json"));
const file=read("test-data/private/swarm/kelantan48/ramadan25.txt","utf8");
const sha=s=>createHash("sha256").update(s).digest("hex");
assert.equal(sha(file),summary.pdf.extractSha256);
const minutes=s=>parseInt(s)*60+Number(s.slice(-2));
const empty=()=>keys.map(()=>[0,0,0,0]);
const counts=(a,d)=>a.forEach((v,n)=>a[n]=v+ +(Math.abs(d)<=n));
const report={point,village,keys,zone:"KTN02",years:[],imsak:zones.map(zone=>({zone,trial:[0,0,0,0],published:[0,0,0,0],otherZone:[0,0,0,0]}))};
const digest=createHash("sha256");
for(let year=2022;year<=2027;year++){
 const rows=read("test-data/private/0.5.0/additional/jakim/KTN02/"+year+".csv","utf8").trim().split(/\r?\n/);
 assert.equal(rows.shift(),"date,"+keys.join(","));
 const table=rows.map(line=>{const [date,...cells]=line.split(",");return [date,...cells.map(minutes)]});
 const ref=archived.find(r=>r.zone==="KTN02"&&r.year===year);
 assert.equal(sha(JSON.stringify(table)),ref.sha256);
 const r={year,days:table.length,station:empty(),village:empty(),villageLoss:empty(),isha18:[0,0,0,0],nonChronological:[]};
 for(const [i,[date,...t]] of table.entries()){
  assert.equal(Date.parse(date),Date.UTC(year,0,i+1));
  assert.equal(t.length,6);
  if(t.some((v,j)=>j>0&&v<=t[j-1]))r.nonChronological.push(date);
  const local=([latitude,longitude],jakimRegion)=>calculatePrayerEvents({latitude,longitude,date,method:"jakim",timezone:"Asia/Kuala_Lumpur",jakimRegion});
  const base=year===2027?calculateJakim2027Trial({date,area:"KTN02"}):calculateJakimHistoricalZone({zone:"KTN02",date});
  const alt=local(village,"kelantan");
  const classic=local(point);
  for(const [j,key] of keys.entries()){
   const a=minutes(base[key].time),b=minutes(alt[key].time);
   if(j!==5)assert.equal(base[key].time,classic[key].time);
   counts(r.station[j],a-t[j]);counts(r.village[j],b-t[j]);
   for(let n=0;n<4;n++)r.villageLoss[j][n]+=+(Math.abs(a-t[j])<=n&&Math.abs(b-t[j])>n);
   digest.update(a+"/"+b+"\n");
  }
  counts(r.isha18,minutes(classic.isha.time)-t[5]);
 }
 report.years.push(r);
}
report.digest=digest.digest("hex");
for(const [i,zone] of zones.entries()){
 const rows=read("test-data/private/0.5.0/additional/jakim/"+zone+"/2025.csv","utf8").trim().split(/\r?\n/).slice(1);
 const table=rows.map(line=>{const [date,...cells]=line.split(",");return [date,...cells.map(minutes)]});
 assert.equal(sha(JSON.stringify(table)),archived.find(r=>r.zone===zone&&r.year===2025).sha256);
 const r=report.imsak[i];
 for(const row of file.trim().split("\n").filter(l=>l.startsWith(zone+" "))){
  const [,day,stamp,printed]=row.split(" ");
  assert.equal(day==="NUZUL"?18:+day+1,+stamp);
  const date="2025-03-"+stamp.padStart(2,"0");
  const target=minutes(printed);
  const e=calculateJakimHistoricalZone({date,zone});
  const swap=calculateJakimHistoricalZone({date,zone:zones[1-i]});
  counts(r.trial,minutes(e.imsak.time)-target);
  counts(r.otherZone,minutes(swap.imsak.time)-target);
  counts(r.published,table.find(a=>a[0]===date)[1]-10-target);
 }
}
writeFileSync(dir+"kelantan58.json",JSON.stringify(report)+"\n");
