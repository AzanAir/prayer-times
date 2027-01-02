// Fixed threshold for every year and clock. The 2022 check uses only spring twilight.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateMoscowTimetableTrial} from "../dist/index.js";
import history from "../site/calendar/review/years47.json" with {type:"json"};
import poster from "../site/calendar/review/moscow54.json" with {type:"json"};
const input={method:"russia",timezone:"Europe/Moscow",latitude:55.741469,longitude:37.615561};
const start=date=>Date.parse(date)/60000;
const point=date=>calculatePrayerEvents({...input,date});
const minute=(e,date)=>e.utcMinute-start(date)+180;
const read=file=>{
 const bytes=readFileSync("test-data/private/swarm/"+file);
 const name=file.split("/").at(-1);
 assert.equal(createHash("sha256").update(bytes).digest("hex"),history.hashes[name]??poster.digests[name]);
 return bytes.toString().trim().split(/\r?\n/).filter(s=>!s.startsWith("date,"));
};
const counts=()=>[0,0,0,0];
const aggregate=key=>({key,point:counts(),trial:counts(),selected:counts(),lost:counts(),improved:0,worse:0});
function add(r,reference,a,b,c){
 assert.equal(c,Math.abs(a-b)<=1?a:b);
 const [x,y,z]=[a,b,c].map(m=>Math.abs(m-reference));
 for(let k=0;k<4;k++){
  r.point[k]+=+(x<=k);r.trial[k]+=+(y<=k);r.selected[k]+=+(z<=k);
  r.lost[k]+=+(x<=k&&z>k);
 }
 r.improved+=+(z<x); r.worse+=+(z>x);
}
const rows=[];
for(const file of ["years47/ru20.csv","../0.5.0/russia/629V5.csv","regions45/ruRegion.csv","regions45/ru2026.csv"]){
 const keys=history.keys;
 const lines=read(file);
 const first=lines[0].slice(0,10);
 const scores=keys.map(aggregate);
 const digest=createHash("sha256");
 for(const [i,line] of lines.entries()){
  const [date,...cells]=line.split(",");
  assert.equal(start(date),start(first)+1440*i);
  if(cells.length===7)assert.equal(cells.pop(),"0");
  assert.equal(cells.length,6);
  const a=point(date),b=calculateMoscowTimetableTrial({date}),c=calculateMoscowTimetableTrial({date,mode:"retain-close"});
  for(const [j,key] of keys.entries()){
   assert.match(cells[j],/^\d\d?:[0-5]\d$/);
   const ref=parseInt(cells[j])*60+Number(cells[j].slice(-2));
   add(scores[j],ref,...[a,b,c].map(e=>minute(e[key],date)));
  }
  digest.update(JSON.stringify([date,keys.map(k=>c[k].utcMinute)]));
 }
 assert.ok(scores.every(s=>s.worse===0));
 rows.push({first,days:lines.length,scores,digest:digest.digest("hex")});
}
// Reuse the published 2020–21 rule without extending the public date range.
const spring=["fajr","isha"].map(aggregate);
const dawn=minute(point("2022-04-24").fajr,"2022-04-24");
const night=minute(calculatePrayerEvents({...input,date:"2022-04-26",highLatitude:"half"}).isha,"2022-04-26");
const entries=read("moscow54/ru22.txt");
assert.equal(entries.length,32);
for(const [i,row] of entries.entries()){
 const date=new Date(Date.UTC(2022,3,1+i)).toISOString().slice(0,10);
 const base=point(date),m=k=>minute(base[k],date);
 const targets=row.split(" ").map(t=>Number(t.slice(0,2))*60+Number(t.slice(2)));
 const proposed=[i<23?m("fajr"):Math.min(dawn-i+23,m("sunrise")-120),
  i<25?m("isha")+1:Math.max(night+i-24,m("maghrib")+120)];
 for(const [j,k] of ["fajr","isha"].entries()){
  const a=m(k),b=proposed[j];
  add(spring[j],targets[j?5:0],a,b,Math.abs(a-b)<=1?a:b);
 }
}
console.log(spring);
for(const r of rows) console.log(r.first,r.scores.map(s=>s.selected.join("/")).join(" "));
writeFileSync("site/calendar/review/moscow59.json",JSON.stringify({rows,spring},null,2)+"\n");
