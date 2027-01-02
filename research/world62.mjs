// Offline year-level audit. Printed minutes, not elapsed UTC, as in district-coverage.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
import {byCode} from "./continent-groups.mjs";
const review="site/calendar/review/";
const get=(path,digest)=>{
 const data=readFileSync(path);
 if(digest)assert.equal(createHash("sha256").update(data).digest("hex"),digest);
 return JSON.parse(data);
};
const archive=get("test-data/private/swarm/paired6/diyanet-2027.json","8de6a5bf3ba0acf3199c13232d509a446174efa9c065f1737a5d5caba5a86390");
const pair=get("test-data/private/swarm/az38/pair.json","b44097bd65472838ac181ee1a39ac89bedc9ae237594a6463f13d33f4fc8c970");
assert.deepEqual(pair["11620"],archive["64C6Y"].old);
const points=new Map(get("../location-catalog/locations.json").map(p=>[p.id,p]));
const revised=new Set(get(review+"annual-clock-refresh.json").sites.map(s=>s.id));
const verified=new Map(get(review+"verified-clocks.json").sites.map(s=>[s.id,s.periods]));
const prior=get(review+"district-coverage.json");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>0);
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const delta=(a,b)=>(a-b+2160)%1440-720;
const below=(count,days)=>count*100<99*days;
const variants=["printed","reviewed","moving"];
const tolerances=[1,2,3];
const buckets=tolerances.map(()=>[]);
for(const [id,entry] of Object.entries(archive)){
 const p=calendarPoint(points,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":entry.url});
 const rows=id==="64C6Y"?pair["33439"]:revised.has(id)?entry.current:entry.old;
 const candidates=tolerances.map(()=>({id:id==="NMV5Q"?"Diyanet 16010":id,city:p.city,code:p.countryCode,region:byCode[p.countryCode],days:rows.length,corrected:0,unresolvedHour:0,printed:empty(),reviewed:empty(),moving:empty()}));
 const site=candidates[0];
 let prev="";
 for(const [date,...times] of rows){
  assert.ok(date.startsWith("2027-")&&date>prev&&times.length===6);
  prev=date;
  const shift=verified.get(id)?.find(a=>a.start<=date&&date<=a.end)?.shift??0;
  site.corrected+=+(shift!==0);
  const options={...p,date,diyanetProfile:"world",polar:"seasonal"};
  const a=calc(options),b=calc({...options,diyanetDawnTransition:"moving-sun-first"});
  const errors=keys.map((k,i)=>{
   const ref=minute(times[i]),value=minute(a[k].time);
   const printed=delta(value,ref),reviewed=delta(value,ref-shift),moving=delta(minute(b[k].time),ref-shift);
   assert.ok(Number.isInteger(printed)&&Number.isInteger(moving));
   for(const t of tolerances){
    const c=candidates[t-1];
    c.printed[i]+=+(Math.abs(printed)<=t);
    c.reviewed[i]+=+(Math.abs(reviewed)<=t);
    c.moving[i]+=+(Math.abs(moving)<=t);
   }
   return reviewed;
  });
  // Diagnostic only. Do not remove any day with this signature.
  site.unresolvedHour+=+([-60,60].some(h=>errors.every(e=>Math.abs(e-h)<=1)));
 }
 for(const [i,c] of candidates.entries()){
  c.corrected=site.corrected;
  c.unresolvedHour=site.unresolvedHour;
  buckets[i].push(c);
 }
}
for(const t of tolerances)report(t,buckets[t-1]);
function report(t,results){
const groups={};
for(const name of ["world","outsideDE","AS","OC","AF","EU","EUoutsideDE","NA","SA","DE"]){
 const sites=results.filter(s=>name==="world"||(name==="outsideDE"&&s.code!=="DE")||s.region===name||(name==="DE"&&s.code==="DE")||(name==="EUoutsideDE"&&s.region==="EU"&&s.code!=="DE"));
 const full=sites.filter(s=>s.days===365);
 const sum=(f,rows=sites)=>rows.reduce((n,r)=>n+f(r),0);
 const group=groups[name]={sites:sites.length,days:sum(s=>s.days),full:full.length,corrected:sum(s=>s.corrected),unresolvedHour:sum(s=>s.unresolvedHour)};
 for(const v of variants){
  const summary=group[v]={hits:keys.map((_,i)=>sum(s=>s[v][i])),below:keys.map((_,i)=>sum(s=>+below(s[v][i],s.days),full)),failedSites:sum(s=>+s[v].some(n=>below(n,s.days)),full)};
  if(t===1&&prior.groups[name]&&v!=="printed"){
   const expected=prior.groups[name][v==="reviewed"?"original":"direct"];
   assert.deepEqual(summary.hits,expected.events.map(a=>a[1]));
  }
 }
 console.log(t,name,group.sites,group.days,group.corrected,group.unresolvedHour,...variants.map(v=>group[v].failedSites+"/"+group[v].below.reduce((a,b)=>a+b)));
}
const exceptions=results.filter(s=>s.days<365||s.corrected||s.unresolvedHour||variants.some(v=>s[v].some(n=>below(n,s.days))));
// Full annual event series can exist even where Maghrib is missing on some days.
const polar=get("test-data/private/swarm/polar40/verified.json","81ff675623ce680c4bfefea5c56218e8d22c082248d39bb4d510715b0437d7e6");
const extended=[];
for(const [id,rows] of Object.entries(polar)){
 const site=exceptions.find(s=>s.id===id);
 assert.equal(site.corrected,0);
 assert.equal(rows.length,365);
 assert.deepEqual(rows.filter(r=>r[5]!==null),archive[id].old);
 const counts={id,days:keys.map(()=>site.days),reviewed:[...site.reviewed],moving:[...site.moving]};
 for(const [date,...clocks] of rows.filter(r=>r[5]===null)){
  const opts={...points.get(id),date,diyanetProfile:"world",polar:"seasonal"};
  const a=calc(opts),b=calc({...opts,diyanetDawnTransition:"moving-sun-first"});
  for(const [i,key] of keys.entries()){
   if(i===4)continue;
   assert.ok(clocks[i]);
   counts.days[i]++;
   counts.reviewed[i]+=+(Math.abs(delta(minute(a[key].time),minute(clocks[i])))<=t);
   counts.moving[i]+=+(Math.abs(delta(minute(b[key].time),minute(clocks[i])))<=t);
  }
 }
 extended.push(counts);
}
const completePairs={};
for(const name of t===1?["world","outsideDE","NA"]:Object.keys(groups)){
 const partial=["world","outsideDE","NA"].includes(name)?extended:[];
 const g=groups[name];
 const n=g.full*6+partial.reduce((n,r)=>n+r.days.filter(v=>v===365).length,0);
 const out=completePairs[name]={n,missing:g.sites*6-n};
 for(const v of variants){
  const k=v==="printed"?"reviewed":v;
  out[v]=g[v].below.reduce((a,b)=>a+b,0)+partial.reduce((n,r)=>n+r[k].filter((h,i)=>r.days[i]===365&&below(h,365)).length,0);
 }
}
console.log(completePairs);
const data={year:2027,keys,groups,exceptions,extended,completePairs};
if(t===1)assert.deepEqual(data,get(review+"world62.json"));
else writeFileSync(review+"world62-"+t+".json",JSON.stringify(data)+"\n");
}
