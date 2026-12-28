// Retrospective 2027 replay. Keep the default on observation days with no earlier input.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {calculateDiyanetSpringTrial,calculateDiyanetEstimate,calculateDiyanetWeekTrial,calculateDiyanetReturnTrial} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
import {byCode} from "./continent-groups.mjs";
const folder=new URL("../site/calendar/review/",import.meta.url);
const read=p=>JSON.parse(readFileSync(p));
const archive=read(process.argv[2]);
const catalog=new Map(read(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const annual=read(new URL("annual-clock-refresh.json",folder));
const reviewed=read(new URL("verified-clocks.json",folder));
const edges=new Map(read(new URL("last-dawn-jpl.json",folder)).edges.map(e=>[e.id,e.baseline]));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const gap=(a,b)=>(a-b+2160)%1440-720;
const empty=()=>keys.map(()=>[0,0,0,0]);
const bucket=()=>({days:0,base:empty(),spring:empty(),trial:empty(),gain:empty(),loss:empty(),earlyGain:empty(),earlyLoss:empty()});
const groups={},sites={};
const separate=process.argv.includes("--independent");
const changes=[];
const median=a=>a.sort((x,y)=>x-y)[3];
const clock=v=>new Date((v+1440)*60000).toISOString().slice(11,16);
function adjust(week){
 const shifts=[0,5].map((j,i)=>{
  const signal=median(week.map(r=>r.diff[j]));
  const duration=median(week.map(r=>r.diff[j]-r.diff[i?4:1]));
  return signal*duration>0?Math.sign(signal)*Math.min(Math.abs(signal),Math.abs(duration)):0;
 });
 if(shifts[0]*shifts[1]>=0||shifts.some(v=>Math.abs(v)<2||Math.abs(v)>10))return [0,0];
 return shifts;
}
for(const [id,r] of Object.entries(archive)){
 const p=calendarPoint(catalog,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":r.url});
 const records=annual.sites.some(s=>s.id===id)?r.current:r.old;
 const periods=reviewed.sites.find(s=>s.id===id)?.periods??[];
 const site={...bucket(),id,region:byCode[p.countryCode],first:null,last:null,early:0,summer:0,autumn:0};
 const targets=[site,...["world",site.region].map(k=>groups[k]??=bucket())];
 const [start,end]=edges.get(id)??[0,-1];
 const eligible=start>0&&end>=start+7&&p.latitude>0&&p.latitude<60;
 const rows=new Map();
 for(const [date,...clocks] of records){
  const shift=periods.find(d=>date>=d.start&&date<=d.end)?.shift??0;
  const local=calculateDiyanetEstimate({...p,date,diyanetProfile:"world",polar:"seasonal"});
  const ref=clocks.map(s=>minute(s)-shift);
  const diff=keys.map((k,j)=>gap(ref[j],minute(local[k].time)));
  const day=(Date.parse(date)-Date.UTC(2027,0,1))/86400000;
  assert.ok(Number.isInteger(day)&&day>=0&&day<365&&!rows.has(day));
  const row={date,fajr:clock(ref[0]),sunrise:clock(ref[1]),maghrib:clock(ref[4]),isha:clock(ref[5])};
  let early=[0,0],trial=local;
  if(eligible&&day>=start-60&&day<=start+6){
   const week=Array.from({length:7},(_,i)=>rows.get(day-7+i));
   if(week.every(Boolean)){
    early=adjust(week);
    const forecast=calculateDiyanetSpringTrial({...p,date,observations:week.map(r=>r.row),onset:separate?"independent":undefined});
    if(separate&&!early[0]){
     const recent=week.slice(-2).map(r=>r.diff);
     const last=recent[1];
     const extra=[0,5].map((j,i)=>{
      const sign=Math.sign(last[j]);
      return recent.every(d=>Math.abs(d[1])<=1&&Math.abs(d[4])<=1&&
       [d[j],d[j]-d[i?4:1]].every(v=>sign*v>=2&&sign*v<=10))?last[j]:0;
     });
     if(extra[0]*extra[1]<=0&&extra.some(Boolean)){
      early=extra;
      changes.push({id,date,region:site.region,shift:extra,before:[diff[0],diff[5]],url:r.url});
     }
    }
    for(const k of ["sunrise","dhuhr","asr","maghrib"])assert.deepEqual(forecast[k],local[k]);
    assert.deepEqual(forecast.imsak,forecast.fajr);
    assert.equal(forecast.fajr.utcMinute,local.fajr.utcMinute+early[0]);
    assert.equal(forecast.isha.utcMinute,local.isha.utcMinute+early[1]);
   }
   if(early.some(Boolean)){site.early++;site.first??=date;site.last=date}
  }
  if(eligible&&day>=start+7){
   const observations=Array.from({length:7},(_,i)=>rows.get(start+i)?.row);
   if(observations.every(Boolean)){
    const fn=day<=end?calculateDiyanetWeekTrial:calculateDiyanetReturnTrial;
    trial=fn({...p,date,observations});
    if([0,5].some(j=>trial[keys[j]].utcMinute!==local[keys[j]].utcMinute))site[day<=end?"summer":"autumn"]++;
   }
  }
  rows.set(day,{diff,row});
  for(const g of targets)g.days++;
  keys.forEach((key,j)=>{
   const a=diff[j],b=a-(j===0?early[0]:j===5?early[1]:0);
   const v=b-(trial[key].utcMinute-local[key].utcMinute);
   if(j>0&&j<5)assert.equal(a,v);
   for(const g of targets)for(let k=0;k<4;k++){
    const prev=Math.abs(a)<=k,mid=Math.abs(b)<=k,next=Math.abs(v)<=k;
    g.base[j][k]+=+prev;g.spring[j][k]+=+mid;g.trial[j][k]+=+next;
    g.gain[j][k]+=+(!prev&&next);g.loss[j][k]+=+(prev&&!next);
    g.earlyGain[j][k]+=+(!prev&&mid);g.earlyLoss[j][k]+=+(prev&&!mid);
   }
  });
 }
 if(site.early||site.summer||site.autumn)sites[id]=site;
}
for(const k of ["world","AS","OC"]){
 const g=groups[k];
 assert.deepEqual(g.base,reviewed.summary[k].verified.map(r=>r.slice(1)));
 console.log(k,g.days,g.trial.map(c=>c[1]),[0,5].map(j=>[g.earlyGain[j],g.earlyLoss[j],g.loss[j]]));
}
for(const r of Object.values(sites))console.log(r.id,r.early,r.summer,r.autumn,r.earlyLoss.flat().reduce((s,v)=>s+v,0));
writeFileSync(new URL(separate?"spring-independent.json":"spring-week.json",folder),JSON.stringify({groups,sites,...(separate?{changes}:{})})+"\n");
