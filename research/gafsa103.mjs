import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {plan,digest} from "./gafsa103-plan.mjs";
const dir="test-data/private/swarm/";
const raw=read(dir+"inm103/gafsa.csv");
assert.equal(digest(raw),"36539dc96224fedc55490c6bf26cdd1888142492bb06f53e73ae2e30564bdaa0");
const sky=JSON.parse(read(dir+"inm103/de421.json"));
const pdf=JSON.parse(read(dir+"inm103/sources.json")).links;
const prior=JSON.parse(read("site/calendar/review/inm89.json")).results.filter(r=>r.site==="gafsa");
const data=raw.toString().trim().split(/\r?\n/).slice(1).map(l=>{
 const [date,...times]=l.split(",");
 assert.equal(times.length,2);
 return [date,...times.map(t=>{assert.match(t,/^[0-2]\d:[0-5]\d$/);return parseInt(t)*60+Number(t.slice(-2))})];
});
assert.equal(data.length,90);
const [dates,early,late]=JSON.parse(read(dir+"inm89/march.json")).gaf25;
const d=(y,m,day)=>new Date(Date.UTC(y,m-1,+day)).toISOString().slice(0,10);
dates.forEach(([n,,day,m],i)=>data.push([d(2025,m,day),+early[i][1]*60+ +early[i][2],+late[i][1]*60+ +late[i][2]]));
for(const [h,m,,a,b,,month,day] of JSON.parse(read(dir+"inm89/tables.json")).gafsa)
 data.push([d(2026,month,day),a*60+ +b,h*60+ +m]);
const pins=["667c7706aff86213f15fb556e37f6596904761dc8a932123ac96d2935a7ec1dc","dfccc07c37f51c48c84db5121f40418c4ee7aadd02d779ed4aa31afd0b6ce091","6ee20e09b2e0febb5ce32d6e23ef78f9fe298b7da79bd08c931173daf1d41b30"];
const counts=()=>[0,0,0,0];
const rows=[];
for(const [i,start] of ["2022-04-02","2023-03-23","2024-03-11","2025-03-01","2026-02-19"].entries()){
 const year=2022+i,forecast=plan(year),hash=digest(JSON.stringify(forecast));
 if(i<3)assert.equal(hash,pins[i]);
 const sample=data.filter(([date])=>date.startsWith(String(year)));
 assert.equal(sample.length,30);
 const url=[pdf[0],pdf[2],pdf[3],...prior.map(r=>r.url)][i];
 for(const point of ["inm","catalog"]){
  const events=["imsak","maghrib"].map(key=>({key,base:counts(),trial:counts(),sky:counts(),lost:counts(),worse:0,peakSolar:0}));
  for(const [j,[date,...ref]] of sample.entries()){
   assert.equal(Date.parse(date),Date.parse(start)+j*86400000);
   const p=forecast.find(r=>r.date===date)[point];
   for(const [k,e] of events.entries()){
    const diff=v=>Math.abs(v[k]-ref[k]);
    const a=diff(p.base),b=diff(p.trial),c=diff(sky[point][date]);
    e.worse+=+(b>a);
    e.peakSolar=Math.max(e.peakSolar,Math.abs(p.trial[k]-sky[point][date][k]));
    for(let t=0;t<=3;t++){
     e.base[t]+=+(a<=t);e.trial[t]+=+(b<=t);e.sky[t]+=+(c<=t);e.lost[t]+=+(a<=t&&b>t);
    }
   }
  }
  if(i>=3&&point==="inm")assert.deepEqual(events.map(e=>e.trial),prior[i-3].events.map(e=>e.trial));
  console.log(year,point,events.map(e=>[e.trial[0],e.trial[1],e.sky[1],e.peakSolar,e.worse]));
  rows.push({year,point,start,url,hash,events});
 }
}
writeFileSync("site/calendar/review/gafsa103.json",JSON.stringify({rows},null,2)+"\n");
