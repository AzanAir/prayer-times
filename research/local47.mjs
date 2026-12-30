// Run from the repository root with a built library and the private dated archives.
import {readFileSync,writeFileSync} from "node:fs";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,calculateJakimCatalogTrial,calculateJakim2027CatalogTrial} from "../dist/index.js";
const text=p=>readFileSync(p,"utf8");
const json=p=>JSON.parse(text(p));
const review="site/calendar/review/";
const root="test-data/private/";
const hash=s=>createHash("sha256").update(s).digest("hex");
const all=json("../location-catalog/locations.json");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>[0,0,0,0];
const stats=()=>({days:0,...Object.fromEntries(["base","trial","lost","gain"].map(k=>[k,keys.map(empty)]))});
function score(r,base,trial,ref){
 r.days++;
 assert.equal(ref.length,6);
 for(const [i,key] of keys.entries()){
  assert.equal(base[key].dayOffset,0);
  assert.equal(trial[key].dayOffset,0);
  const a=Math.abs(minute(base[key].time)-ref[i]),b=Math.abs(minute(trial[key].time)-ref[i]);
  for(let n=0;n<4;n++){
   r.base[i][n]+=+(a<=n);r.trial[i][n]+=+(b<=n);
   r.lost[i][n]+=+(a<=n&&b>n);r.gain[i][n]+=+(a>n&&b<=n);
  }
 }
}
function minute(s){
 assert.match(s,/^([01]?\d|2[0-3]):[0-5]\d$/);
 return parseInt(s)*60+Number(s.slice(-2));
}
const cohort=country=>all.filter(x=>x.countryCode===country).map(x=>x.id).sort();
const report={keys,catalog:{QA:cohort("QA"),MY:cohort("MY")},doha:{},kelantan:{}};
assert.deepEqual(report.catalog.QA,["3T3QC","NPZJS","Y6C79"]);
assert.equal(report.catalog.MY.length,31);
const mappings=json("research/malaysia-ids.json");
assert.deepEqual(Object.keys(mappings).sort(),report.catalog.MY);
assert.deepEqual(Object.keys(mappings).filter(id=>mappings[id].zone.startsWith("KTN")),["PLL9H"]);
const q=all.find(p=>p.id==="NPZJS"),k=all.find(p=>p.id==="PLL9H");
assert.deepEqual([q.latitude,q.longitude,q.timezone,q.countryCode],[25.251557,51.564826,"Asia/Qatar","QA"]);
assert.deepEqual([k.latitude,k.longitude,k.timezone,k.countryCode],[6.04861,102.273206,"Asia/Kuala_Lumpur","MY"]);
assert.equal(mappings[k.id].zone,"KTN01");
const windows=json(review+"doha-windows.json");
const dates=new Map();
for(const [i,name] of ["qatar","spring","qwinter","may","jun","jul"].entries()){
 const lines=text(root+"swarm/local47/"+name+".csv").trim().split(/\r?\n/).sort();
 assert.equal(hash(lines.join("\n")),windows[i].sha256);
 for(const line of lines){
  const [date,...clocks]=line.split(",");
  assert.ok(!dates.has(date));dates.set(date,clocks.map(minute));
 }
}
assert.equal(dates.size,237);
const autumn=text(root+"swarm/regions45/doha.json");
assert.equal(hash(autumn),"018f788fa3095d4eb35869b87cb6f0c8e09482d255963630c4270d9d5bc0cac5");
for(const [date,clocks] of JSON.parse(autumn)){
 if(dates.has(date))assert.deepEqual(dates.get(date),clocks);
 dates.set(date,clocks);
}
assert.equal(dates.size,296);
const group=id=>({id,full:stats(),limited:stats(),years:{},digest:null});
const dh=report.doha=group(q.id),kl=report.kelantan=group(k.id);
function record(g,date,base,full,limited,ref,digest){
 const y=date.slice(0,4);
 score(g.full,base,full,ref);score(g.limited,base,limited,ref);
 score(g.years[y]??=stats(),base,limited,ref);
 assert.deepEqual(limited.imsak,base.imsak);
 for(const [j,key] of keys.entries()){
  if(j<(g===kl?5:4))assert.deepEqual(limited[key],base[key]);
  if(j)assert.ok(limited[key].utcMinute>limited[keys[j-1]].utcMinute);
 }
 digest.update([date,...keys.map(key=>limited[key].utcMinute)].join(",")+"\n");
}
const dq=createHash("sha256"),dk=createHash("sha256");
for(const [date,ref] of [...dates].sort()){
 assert.equal(ref[5]-ref[4],90);
 const o={latitude:q.latitude,longitude:q.longitude,timezone:q.timezone,countryCode:"QA",method:"qatar",date};
 record(dh,date,calc(o),calc({...o,regionalProfile:"doha"}),calc({...o,regionalProfile:"doha-evening"}),ref,dq);
}
dh.digest=dq.digest("hex");
const extra=text(root+"swarm/local47/extra.json");
assert.equal(hash(extra),"1971c42c27d509bad20fc20a86c845d9f3d9ab2dae0d953871134fa17d67ec94");
const winter=report.winter=group(q.id),dw=createHash("sha256");
winter.dates=[["2025-11-22","2026-02-17"]];
winter.exceptions=[];
for(const [i,[date,ref]] of JSON.parse(extra).entries()){
 assert.equal(date,new Date(Date.UTC(2025,10,22+i)).toISOString().slice(0,10));
 assert.ok(!dates.has(date));
 assert.equal(ref[5]-ref[4],90);
 const o={latitude:q.latitude,longitude:q.longitude,timezone:q.timezone,countryCode:"QA",method:"qatar",date};
 const limited=calc({...o,regionalProfile:"doha-evening"});
 const gap=minute(limited.maghrib.time)-ref[4];
 if(Math.abs(gap)>1)winter.exceptions.push([date,gap]);
 record(winter,date,calc(o),calc({...o,regionalProfile:"doha"}),limited,ref,dw);
}
assert.equal(winter.limited.days,88);
winter.digest=dw.digest("hex");
const solar=text(root+"swarm/local47/solar.json");
assert.equal(hash(solar),"ba803114e2639000162124ed1ae806926a6f3f340c82dc2dbca49d754f56a7da");
const reference=JSON.parse(solar);
winter.pdfs=[6,7,8].map(n=>createHash("sha256").update(readFileSync(root+"swarm/local47/q"+n+".pdf")).digest("hex"));
const model=report.dohaModels={fixedTwo:stats(),fixedThree:stats(),upward:stats(),peakSeconds:0,independentWithin:0};
for(const [date,ref] of [...dates,...JSON.parse(extra)]){
 const o={latitude:q.latitude,longitude:q.longitude,timezone:q.timezone,countryCode:"QA",method:"qatar",date};
 const base=calc(o);
 const advance=clock=>{
  const trial={...base};
  for(const [key,increment] of [["maghrib",0],["isha",90]]){
   const minuteOfDay=clock+increment;
   trial[key]={...base[key],time:new Date(minuteOfDay*60000).toISOString().slice(11,16),
    utcMinute:Date.parse(date)/60000+minuteOfDay-180};
  }
  return trial;
 };
 const sun=new SolarTime(new Date(date),o).sunset*60+180;
 score(model.fixedTwo,base,advance(minute(base.maghrib.time)+2),ref);
 score(model.fixedThree,base,calc({...o,regionalProfile:"doha-evening"}),ref);
 score(model.upward,base,advance(Math.ceil(sun)+2),ref);
 if(!dates.has(date)){
  model.peakSeconds=Math.max(model.peakSeconds,Math.abs(sun-reference[date])*60);
  model.independentWithin+=+(Math.abs(Math.ceil(reference[date])+2-ref[4])<=1);
 }
}
model.peakSeconds=Number(model.peakSeconds.toFixed(3));
dh.dates=[...dates.keys()].sort().reduce((a,d)=>{
 const last=a.at(-1);
 if(last&&Date.parse(d)===Date.parse(last[1])+86400000)last[1]=d;
 else a.push([d,d]);
 return a;
},[]);
const pins=json(review+"kelantan-years.json");
for(let year=2022;year<=2027;year++){
 const lines=text(root+"0.5.0/additional/jakim/KTN01/"+year+".csv").trim().split(/\r?\n/).slice(1);
 const records=lines.map((l,i)=>{
  const [date,...clocks]=l.split(",");
  assert.equal(date,new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10));
  return [date,...clocks.map(minute)];
 });
 assert.equal(records.length,year===2024?366:365);
 const pin=pins.find(r=>r.year===year&&r.zone==="KTN01");
 assert.equal(hash(JSON.stringify(records)),pin.sha256);
 for(const [date,...ref] of records){
  const base=calc({method:"jakim",latitude:k.latitude,longitude:k.longitude,timezone:k.timezone,countryCode:"MY",date});
  const result=(year===2027?calculateJakim2027CatalogTrial:calculateJakimCatalogTrial)({location:k,date});
  assert.equal(result.zone??result.area,"KTN01");
  record(kl,date,base,result.events,{...base,isha:result.events.isha},ref,dk);
 }
}
kl.digest=dk.digest("hex");
for(const g of [dh,kl,winter])console.log(g.id,g.limited.days,g.limited.base.slice(4),g.limited.trial.slice(4),g.limited.lost.slice(4),g.full.lost.map(a=>a[0]));
writeFileSync(review+"local47.json",JSON.stringify(report,null,2)+"\n");
