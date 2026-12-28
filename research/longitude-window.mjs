// Fixed-latitude sensitivity. Integer seconds are samples, not a continuous proof.
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
const dir="site/calendar/review/";
const json=f=>JSON.parse(read(f));
const raw=read("test-data/private/swarm/paired6/diyanet-2027.json");
assert.equal(createHash("sha256").update(raw).digest("hex"),"8de6a5bf3ba0acf3199c13232d509a446174efa9c065f1737a5d5caba5a86390");
const archive=JSON.parse(raw);
const points=json("../location-catalog/locations.json");
const revised=new Set(json(dir+"annual-clock-refresh.json").sites.map(s=>s.id));
const verified=json(dir+"verified-clocks.json");
const {keys,noon1,meridian12}=json(dir+"january-geometry.json");
const min=t=>Number(t.slice(0,2))*60+Number(t.slice(-2));
function ranges(rows){
 const out=[];
 for(const {sec} of rows){
  if(out.at(-1)?.[1]===sec-1)out.at(-1)[1]=sec;
  else out.push([sec,sec]);
 }
 return out;
}
const results=[];
for(const s of noon1.exceptions.filter(s=>s.point&&s.stats.some(e=>e.gain||e.before<e.n))){
 const p=points.find(p=>p.id===s.id);
 const r=archive[p.id];
 const periods=verified.sites.find(a=>a.id===p.id)?.periods??[];
 const rows=(revised.has(p.id)?r.current:r.old).map(([date,...clocks],i)=>{
  assert.equal(Date.parse(date),Date.UTC(2027,0,i+1));
  const shift=periods.find(a=>date>=a.start&&date<=a.end)?.shift??0;
  return {date,ref:clocks.map(t=>min(t)-shift)};
 });
 assert.equal(rows.length,365);
 const errors=sec=>rows.map(({date,ref})=>{
  const e=calc({...p,date,longitude:p.longitude-sec/240,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"moving-sun-first"});
  return keys.map((k,i)=>Math.abs((min(e[k].time)-ref[i]+3600)%1440-720));
 });
 const original=errors(0);
 const tests=[];
 for(let sec=-120;sec<=120;sec++){
  const misses=keys.map(()=>0);
  let exactLoss=0,loss=0;
  errors(sec).forEach((day,i)=>day.forEach((v,j)=>{
   misses[j]+=+(v>1);
   loss+=+(v>1&&original[i][j]<=1);
   exactLoss+=+(v>0&&original[i][j]===0);
  }));
  tests.push({sec,misses,loss,exactLoss});
 }
 const pass=tests.filter(t=>t.misses.every(m=>m<=3));
 const clean=pass.filter(t=>!t.loss);
 const perfect=clean.filter(t=>t.misses.every(m=>!m));
 const minimum=arr=>arr.length?Math.min(...arr.map(t=>t.exactLoss)):null;
 results.push({id:p.id,city:p.city,initialExact:original.flat().filter(x=>x===0).length,initial:tests[120].misses,pass:ranges(pass),protected:ranges(clean),perfect:ranges(perfect),minExactLost:minimum(clean),minPerfectLost:minimum(perfect)});
}
assert.ok(meridian12.exceptions.filter(r=>r.residuals.length).every(r=>results.some(s=>s.id===r.id)));
writeFileSync(dir+"longitude-window.json",JSON.stringify(results)+"\n");
