// Run after build. The only argument is the private output of annual-clock-refresh.py.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
import {byCode} from "./continent-groups.mjs";
const read=path=>JSON.parse(readFileSync(path));
const records=read(process.argv[2]);
const dir=new URL("../site/calendar/review/",import.meta.url);
const frozen=read(new URL("tolerance.json",dir));
const catalog=new Map(read(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const events=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>events.map(()=>[0,0,0,0,0]);
// Durations are invariant under a common clock displacement, including across midnight.
const spans=[[0,1],[1,2],[2,3],[3,4],[4,5],[1,4]];
const bucket=()=>({archive:counts(),current:counts(),intervals:spans.map(()=>[0,0,0,0,0])});
function extend(periods,date){
 const last=periods.at(-1);
 if(last&&Date.parse(date)-Date.parse(last[1])===86400000)last[1]=date;
 else periods.push([date,date]);
}
const groups={},countries={},sites=[],allSites={};
const minute=t=>Number(t.split(":")[0])*60+Number(t.slice(-2));
const difference=(a,b)=>(a-b+2160)%1440-720;
function score(rows,i,delta){
 rows[i][0]++;
 for(let m=0;m<=3;m++)rows[i][1+m]+=+(Math.abs(delta)<=m);
}
assert.equal(Object.keys(records).length,750);
for(const [id,{old,current,noon,url,num,name}] of Object.entries(records)){
 const p=calendarPoint(catalog,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":url});
 const country=p.countryCode,region=byCode[country];
 const targets=["world",region].map(code=>groups[code]??=bucket());
 targets.push(countries[country]??=bucket());
 const seen=new Set();
 const item={id,num,name,url,country,city:p.city,hour:0,offsetDays:[],outside:spans.map(()=>[]),...bucket(),revisions:{},noonCheck:{local:0,ahead:0,behind:0,other:0}};
 allSites[id]=item;
 targets.push(item);
 if(current)sites.push(item);
 for(const [index,[date,...clocks]] of old.entries()){
  assert.ok(!seen.has(date)&&date.startsWith("2027-")&&clocks.length===6);
  seen.add(date);
  const updated=current?current[index].slice(1):clocks;
  const result=calculateDiyanetEstimate({...p,date,diyanetProfile:"world",polar:"seasonal"});
  const diffs=events.map((event,i)=>difference(minute(result[event].time),minute(updated[i])));
  spans.forEach(([a,b],i)=>{
   const residual=difference(diffs[b],diffs[a]);
   // A revised source must only change by a common shift for this to apply to both snapshots.
   assert.equal(residual,difference(minute(result[events[b]].time)-minute(result[events[a]].time),
     minute(clocks[b])-minute(clocks[a])));
   for(const t of targets)score(t.intervals,i,residual);
   if(current&&Math.abs(residual)>1)extend(item.outside[i],date);
  });
  if(current){
   assert.equal(current[index][0],date);
   const adjustments=updated.map((t,i)=>difference(minute(t),minute(clocks[i])));
   const summer=date<"2027-04-04"||date>="2027-10-03";
   const expected=num===15507?60:summer&&[11350,11412,11417,11316].includes(num)?-60:0;
   assert.deepEqual(adjustments,Array(6).fill(expected),id+" "+date);
   const shift=minute(updated[2])-noon[index];
   item.noonCheck[Math.abs(shift)<=1?"local":Math.abs(shift-60)<=1?"ahead":Math.abs(shift+60)<=1?"behind":"other"]++;
   if(Math.abs(Math.abs(shift)-60)<=1)extend(item.offsetDays,date);
   if(expected)assert.ok(diffs.every(v=>Math.abs(v)<=1),date);
   if(num===11324)assert.ok(diffs.every(v=>Math.abs(v+(summer?60:0))<=1),date);
   if([60,-60].some(shift=>diffs.every(v=>Math.abs(v-shift)<=1)))item.hour++;
  }
  for(const [i,event] of events.entries()){
   const actual=minute(result[event].time),prior=minute(clocks[i]),fresh=minute(updated[i]);
   if(current){
    const shift=difference(fresh,prior);
    item.revisions[shift]=(item.revisions[shift]??0)+1;
   }
   for(const t of targets){
    score(t.archive,i,difference(actual,prior));
    score(t.current,i,difference(actual,fresh));
   }
  }
 }
 if(current)console.log(id,item.revisions,item.noonCheck,item.current.map(r=>r[2]));
}
assert.equal(sites.length,17);
assert.equal(Object.keys(countries).length,204);
for(const [code,d] of Object.entries(groups))assert.deepEqual(d.archive,frozen.regions[code],code);
for(const [code,d] of Object.entries(countries))assert.deepEqual(d.archive,frozen.country[code],code);
const summary={world:groups.world,AS:groups.AS,OC:groups.OC,AU:countries.AU,GE:countries.GE,MN:countries.MN};
const durationCsv=["scope,code,start,end,observed,exact,within_1,within_2,within_3"];
const csv=["scope,code,snapshot,event,observed,exact,within_1,within_2,within_3"];
for(const [scope,records] of [["regions",groups],["country",countries],["site",Object.fromEntries(sites.map(r=>[r.id,r]))]]){
 for(const [code,d] of Object.entries(scope==="site"?allSites:records)){
  d.intervals.forEach((row,i)=>{
   assert.equal(row[0],d.current[0][0]);
   durationCsv.push([scope,code,...spans[i].map(index=>events[index]),...row].join(","));
  });
 }
 for(const [code,d] of Object.entries(records))for(const snapshot of ["archive","current"]){
  d[snapshot].forEach((row,i)=>csv.push([scope,code,snapshot,events[i],...row].join(",")));
 }
}
writeFileSync(new URL("annual-intervals.csv",dir),durationCsv.join("\n")+"\n");
writeFileSync(new URL("annual-clock-refresh.csv",dir),csv.join("\n")+"\n");
writeFileSync(new URL("annual-clock-refresh.json",dir),JSON.stringify({events,locations:750,sites,summary},null,2)+"\n");
