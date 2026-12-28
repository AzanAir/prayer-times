import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {missingModelDawn} from "../dist/turkey.js";
import {returnRamp} from "./return-week.mjs";
const points=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>keys.map(()=>[0,0,0,0]);
const minute=t=>{assert.match(t,/^([01]\d|2[0-3]):[0-5]\d$/);return Number(t.slice(0,2))*60+Number(t.slice(3))};
const elapsed=(a,b)=>(a-b+1440)%1440;
const diff=(a,b)=>elapsed(a+720,b)-720;
const iso=d=>new Date(d*86400000).toISOString().slice(0,10);
const median=a=>a.sort((x,y)=>x-y)[3];
const result=[];
for(const {rows,transits,...source} of JSON.parse(readFileSync(process.argv[2]))){
 const p=points.find(p=>p.id===source.id);
 const noon={within:0,earlyHour:0,other:0},march={nearHour:0,exactHour:0},loss=counts();
 const data=new Map(),events=counts(),verified=counts(),returnBase=counts(),returnTrial=counts(),months={},lead={};
 for(const [date,...text] of rows){
  assert.ok(date.startsWith("2026-")&&!data.has(date));
  const day=Date.parse(date)/86400000;
  assert.equal(iso(day),date);
  const ref=text.map(minute);
  assert.equal(ref.length,6);
  const times=calculateDiyanetEstimate({...p,date,polar:"seasonal",diyanetProfile:"world"});
  const base=keys.map(k=>minute(times[k].time));
  const residual=ref[2]-transits[data.size]-5;
  noon[Math.abs(residual)<=1.5?"within":Math.abs(residual+60)<=1.5?"earlyHour":"other"]++;
  if(date.startsWith("2026-03"))base.forEach((v,i)=>{
   march.nearHour+=+(Math.abs(diff(v,ref[i])-60)<=1);
   march.exactHour+=+(diff(v,ref[i])===60);
  });
  const shift=source.id==="5XNFW"&&date.startsWith("2026-03")?60:0;
  if(shift)assert.ok(Math.abs(residual+60)<=1.5);
  base.forEach((v,j)=>{
   for(let n=0;n<4;n++)verified[j][n]+=+(Math.abs(diff(v,ref[j]+shift))<=n);
  });
  const night=elapsed(base[1],base[4]);
  const gap=elapsed(ref[1],ref[0]);
  lead[gap]=(lead[gap]??0)+1;
  const durations=[gap-elapsed(base[1],base[0]),elapsed(ref[5],ref[4])-elapsed(base[5],base[4])];
  const clocks=[diff(base[0],ref[0]),diff(ref[5],base[5])];
  data.set(day,{times,base,ref,night,durations,clocks});
  const m=months[date.slice(5,7)]??={days:0,events:counts()};
  m.days++;
  for(const hist of [events,m.events])base.forEach((v,j)=>{
   for(let n=0;n<4;n++)hist[j][n]+=+(Math.abs(diff(v,ref[j]))<=n);
  });
 }
 const missing=[...data.keys()].filter(day=>missingModelDawn(day,p.latitude,p.longitude));
 let summer=null;
 if(missing.length){
  const first=missing[0],last=missing.at(-1),week=missing.slice(0,7).map(d=>data.get(d));
  assert.equal(data.size,365);
  assert.equal(last-first+1,missing.length);
  assert.ok(week.length===7&&last>first+6);
  const scale=median(week.map(d=>d.night));
  const signals=[0,1].map(j=>{
   const [a,b]=["durations","clocks"].map(k=>median(week.map(d=>d[k][j]*scale/d.night)));
   return a*b>0?Math.sign(a)*Math.min(Math.abs(a),Math.abs(b)):0;
  });
  const active=signals[0]*signals[1]>0&&signals.every(v=>Math.abs(v)>=2);
  const end=data.get(last);
  const changes=signals.map((v,j)=>active?(j?1:-1)*Math.round(v*end.night/scale):0);
  const accepted=changes.every(v=>Math.abs(v)<=10);
  const edge={...end.times};
  for(const [i,k] of ["fajr","isha"].entries())if(accepted)edge[k]={utcMinute:end.times[k].utcMinute+changes[i]};
  const plan=returnRamp(p,last,end.times,edge);
  const days=Date.UTC(2026,11,31)/86400000-last;
  for(let d=last+1;d<=last+days;d++){
   const {times,ref,base}=data.get(d);
   keys.forEach((key,j)=>{
    const delta=(plan.get(d)?.[key]??times[key].utcMinute)-times[key].utcMinute;
    for(let n=0;n<4;n++){
     loss[j][n]+=+(Math.abs(diff(base[j],ref[j]))<=n&&Math.abs(diff(base[j]+delta,ref[j]))>n);
     returnBase[j][n]+=+(Math.abs(diff(base[j],ref[j]))<=n);
     returnTrial[j][n]+=+(Math.abs(diff(base[j]+delta,ref[j]))<=n);
    }
   });
  }
  summer={first:iso(first),last:iso(last),days,changes,accepted,loss,returnBase,returnTrial};
 }
 result.push({...source,city:p.city,days:data.size,events,verified,months,noon,march,lead30:lead[30]??0,summer});
 console.log(p.city,data.size,events,summer?.changes,summer?.accepted,lead[30],summer?.returnBase[0],summer?.returnTrial[0]);
}
writeFileSync(new URL("../site/calendar/review/ditib-relay.json",import.meta.url),JSON.stringify(result)+"\n");
