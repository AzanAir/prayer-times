// Fixed seven-date input, no learned coordinates. Only the published clock is estimated.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate,estimateDiyanetPrintedOffset} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
import {byCode} from "./continent-groups.mjs";
const folder=new URL("../site/calendar/review/",import.meta.url);
const read=p=>JSON.parse(readFileSync(p));
const archive=read(process.argv[2]);
const catalog=new Map(read(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const annual=read(new URL("annual-clock-refresh.json",folder));
const reviewed=read(new URL("verified-clocks.json",folder));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const gap=(a,b)=>(a-b+2160)%1440-720;
const empty=()=>keys.map(()=>[0,0,0,0]);
const bucket=()=>({days:0,base:empty(),trial:empty(),gain:empty(),loss:empty()});
const sample=()=>({windows:0,skipped:0,active:0,groups:{},changed:{}});
const output={annual:sample(),weekly:sample(),reduced:sample()};
const totals=empty();
function signal(rows){
 const medians=[1,2,4].map(j=>rows.map(d=>d.errors[j]).sort((a,b)=>a-b)[3]);
 const v=medians[1];
 if(Math.abs(v)<2||Math.abs(v)>5||!medians.every(m=>m===v))return 0;
 if(rows.some(r=>[1,2,4].some(j=>Math.abs(r.errors[j]-v)>1)))return 0;
 return v;
}
function score(t,errors,v){
 t.days++;
 errors.forEach((err,j)=>{
  for(let n=0;n<4;n++){
   const was=Math.abs(err)<=n,now=Math.abs(err-v)<=n;
   t.base[j][n]+=+was;t.trial[j][n]+=+now;
   t.gain[j][n]+=+(!was&&now);t.loss[j][n]+=+(was&&!now);
  }
 });
}
for(const [id,r] of Object.entries(archive)){
 const p=calendarPoint(catalog,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":r.url});
 const records=annual.sites.some(s=>s.id===id)?r.current:r.old;
 const periods=reviewed.sites.find(s=>s.id===id)?.periods??[];
 const rows=new Map();
 for(const [date,...clocks] of records){
  const shift=periods.find(d=>date>=d.start&&date<=d.end)?.shift??0;
  const local=calculateDiyanetEstimate({...p,date,diyanetProfile:"world",polar:"seasonal"});
  const errors=keys.map((k,j)=>gap(minute(clocks[j])-shift,minute(local[k].time)));
  const day=(Date.parse(date)-Date.UTC(2027,0,1))/86400000;
  assert.ok(Number.isInteger(day)&&day>=0&&day<365&&!rows.has(day));
  rows.set(day,{date,errors,sunrise:clocks[1],dhuhr:clocks[2],maghrib:clocks[4]});
  errors.forEach((v,j)=>{for(let n=0;n<4;n++)totals[j][n]+=+(Math.abs(v)<=n)});
 }
 function run(t,i,end,firstOnly=false){
  const input=Array.from({length:7},(_,k)=>rows.get(i+k));
  if(input.some(r=>!r)){t.skipped++;return}
  const signalValue=signal(input);
  if(!firstOnly){
   const observations=input.map(({date,sunrise,dhuhr,maghrib})=>({date,sunrise,dhuhr,maghrib}));
   const actual=estimateDiyanetPrintedOffset({...p,observations});
   assert.equal(actual,signalValue||null,id+" "+input[0].date);
  }
  const v=firstOnly?Math.sign(signalValue)*Math.max(0,Math.abs(signalValue)-1):signalValue;
  t.windows++;
  t.active+=+(v!==0);
  const targets=["world",byCode[p.countryCode]].map(g=>t.groups[g]??=bucket());
  if(v){
   const b=t.changed[id]??={...bucket(),city:p.city,shifts:{}};
   b.shifts[v]=(b.shifts[v]??0)+1;
   targets.push(b);
  }
  for(let j=i+7;j<end;j++){
   const row=rows.get(j);
   if(row)for(const b of targets)score(b,row.errors,v);
  }
 }
 run(output.annual,0,365);
 run(output.reduced,0,365,true);
 for(let start=0;start+7<365;start+=7)run(output.weekly,start,Math.min(start+14,365));
}
assert.deepEqual(totals,reviewed.summary.world.verified.map(c=>c.slice(1)));
for(const [name,r] of Object.entries(output)){
 const sum=a=>a.reduce((s,v)=>s+v[1],0);
 console.log(name,r.windows,r.skipped,r.active,r.groups.world.days);
 for(const [id,s] of Object.entries(r.changed))console.log(id,s.shifts,s.days,sum(s.gain),sum(s.loss),s.loss.map(c=>c[0]));
}
writeFileSync(new URL("printed-week.json",folder),JSON.stringify(output)+"\n");
