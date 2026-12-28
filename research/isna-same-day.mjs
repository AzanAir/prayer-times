// Fixed points and independent crossings. The feasibility bound is not a forecast.
import assert from "node:assert/strict";
import {readFileSync as read, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,explainPrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const file=name=>read(process.argv[2]+"/"+name,"utf8");
const sha=s=>createHash("sha256").update(s).digest("hex");
const prior=file("king4/samples.json"),additional=file("isna6/inputs.json");
assert.equal(sha(prior),"a8b5b63ef856bc180a151ec95cf1404da0415afcdaa32bbfbf4261f1b21c8037");
assert.equal(sha(additional),"f655c5cc4818f409b674918e53c4ba4d8c650a1f47a624838d5a6f96ed9778fd");
const {sites,rows,keys}=JSON.parse(prior);
const cleveland=JSON.parse(additional);
sites.cleveland=[...cleveland.points[0],"America/New_York","standard"];
for(const [date,west,clocks] of cleveland.rows)rows.push({site:"cleveland",date,west,t:clocks.map(v=>v+west)});
import {verifyStarts} from "./isna-columns.mjs";
const papers=file("isna17/inputs.json"),limits=file("paired6/limits.csv"),local=file("isna17/crossings.csv");
assert.equal(sha(papers),"45aba42cc0309bd3718cdc7b97dbf4d9066d9dd91e196e440372ddd446d880b8");
assert.equal(sha(limits),"d371c87380b73672e09807c890df3501b0c553e37109b890c4e4ad4a4b98feed");
assert.equal(sha(local),"dec2034fabe729bd5d0f3c225b47d239ed54a6b3c6cdbd5c1ca7fdb3e0b0232b");
const names=["king","ocean","cleveland","newark"];
sites.newark=[39.6155,-75.7044,"America/New_York"];
const starts=JSON.parse(papers).flatMap(m=>m.rows.map(([date,v])=>[date,...v.slice(0,2)]));
verifyStarts("newark",starts);
const series=names.slice(0,3).map(site=>rows.filter(r=>r.site===site&&r.date.startsWith("2026-")).sort((a,b)=>a.date.localeCompare(b.date)));
verifyStarts("kingston",series[0].map(r=>[r.date,...r.t.map(v=>v-r.west)]));
for(const s of series)assert.equal(s.length,365);
const physics=new Map();
for(const line of limits.trim().split("\n")){
 const [site,date,j,p]=line.split(",");
 physics.set(site+date,[+j,+p]);
}
for(const line of local.trim().split("\n")){
 const [date,key,j,p]=line.split(",");
 if(key==="fajr")physics.set("newark"+date,[+j,+p]);
}
const days=starts.map(([date,start],i)=>names.map((site,k)=>{
 const [latitude,longitude,timezone]=sites[site];
 const input={latitude,longitude,timezone,date,method:"isna"};
 const event=calculatePrayerEvents(input).fajr;
 const base=event.utcMinute-Date.parse(date)/60000;
 const raw=(explainPrayerEvents(input).details.fajr.baseUtcMs-Date.parse(date))/60000;
 assert.equal(Math.round(raw),base);
 const west=base-parseInt(event.time)*60-Number(event.time.slice(-2));
 assert.equal(west,series[0][i].west);
 const r=series[k]?.[i];
 if(r){assert.equal(r.date,date);assert.equal(r.west,west)}
 const target=r?r.t[0]:start+west;
 assert.ok(Number.isInteger(target));
 const [jpl,py]=physics.get(site+date).map(v=>v+(r?0:west));
 assert.ok(Math.abs(jpl-py)<0.1&&Math.abs(raw-jpl)<1,date);
 return {target,base,raw,jpl,py};
}));
const hit=(v,t)=>Math.abs(Math.round(v)-t)<=1;
function summarize(sample){
 const counts=names.map((_,k)=>{
  const data=sample.map(d=>d[k]);
  const diff=data.map(r=>r.target-r.base);
  return {within:diff.filter(v=>Math.abs(v)<=1).length,plus2:diff.filter(v=>v===2).length,
   plus3:diff.filter(v=>v===3).length,meanSeconds:Math.round(data.reduce((s,r)=>s+(r.target-r.jpl)*60,0)/data.length)};
 });
 // At exactly three minutes the half-open shift intervals only touch.
 const conflicts={};
 for(const key of ["base","raw","jpl","py"])conflicts[key]=sample.filter(day=>{
  const delta=day.map(r=>r.target-r[key]);
  return Math.max(...delta)-Math.min(...delta)>=3;
 }).length;
 // Intersect all intervals protecting existing hits. Search in integer seconds.
 let low=-180,high=180;
 for(const day of sample)for(const {base,raw,target} of day)if(hit(base,target)){
  const ms=Math.round((target-raw)*60000);
  low=Math.max(low,Math.ceil((ms-90000)/1000));
  high=Math.min(high,Math.ceil((ms+90000)/1000)-1);
 }
 assert.ok(low<=0&&high>=0);
 const best={seconds:0,within:counts[0].within};
 for(let seconds=low;seconds<=high;seconds++){
  const within=sample.filter(([r])=>hit((Math.round(r.raw*60000)+seconds*1000)/60000,r.target)).length;
  if(within>best.within)Object.assign(best,{seconds,within});
 }
 return {days:sample.length,counts,conflicts,best};
}
const months=Array.from({length:12},(_,i)=>summarize(days.filter((_,k)=>new Date(Date.UTC(2026,0,k+1)).getUTCMonth()===i)));
const annual=summarize(days);
const monthlyMax=months.reduce((sum,m)=>sum+m.best.within,0);
console.log(annual,monthlyMax);
writeFileSync("site/calendar/review/isna-same-day.json",JSON.stringify({names,sha256:[prior,additional,papers,limits,local].map(sha),annual,monthlyMax,months},null,2)+"\n");
