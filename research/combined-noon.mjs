// Display-clock reconstruction only. Never return local prayer times from this study.
import {returnRamp} from "./return-week.mjs";
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {calculateDiyanetEstimate,calculateDiyanetWeekTrial} from "../dist/index.js";
import {byCode} from "./continent-groups.mjs";
const read=p=>JSON.parse(readFileSync(p));
const folder=new URL("../site/calendar/review/",import.meta.url);
const records=read(process.argv[2]),{summer,shifts}=read(process.argv[3]);
const {summary}=read(new URL("annual-clock-refresh.json",folder));
const edges=new Map(read(new URL("last-dawn-jpl.json",folder)).edges.map(e=>[e.id,e.baseline]));
const points=new Map(read(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>keys.map(()=>[0,0,0,0]);
const bucket=()=>({sites:0,trained:0,days:0,shifted:0,annual:counts(),ramp:counts(),rampGain:counts(),rampLoss:counts(),base:counts(),clock:counts(),combined:counts(),gain:counts(),loss:counts()});
const groups={AS:bucket(),OC:bucket()},sites=[];
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const clock=v=>new Date((v+1440)*60000).toISOString().slice(11,16);
const difference=(a,b)=>(a-b+2160)%1440-720;
for(const [id,r] of Object.entries(records)){
 const p=points.get(id),region=byCode[p.countryCode];
 if(!Object.hasOwn(groups,region))continue;
 const rows=r.current??r.old;
 assert.equal(rows.length,365);
 const bias=shifts[id];
 assert.ok([-60,0,60].includes(bias));
 const shift=i=>p.countryCode==="AU"&&bias===60?summer[i]:bias;
 const [start,end]=edges.get(id)??[365,364];
 const train=start+7<=end;
 const site={...bucket(),id,region,city:p.city,bias};
 const targets=[groups[region],site];
 for(const t of targets){t.sites++;t.trained+=+train}
 const observations=[];
 let plan=new Map();
 for(const [i,[date,...ref]] of rows.entries()){
  assert.equal(date,new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
  const result=calculateDiyanetEstimate({...p,date,diyanetProfile:"world",polar:"seasonal"});
  const offset=shift(i);
  const study=train&&i>=start&&i<start+7;
  if(study){
   const local=k=>clock(minute(ref[k])-offset);
   observations.push({date,fajr:local(0),sunrise:local(1),maghrib:local(4),isha:local(5)});
  }
  const trial=train&&i>=start+7&&i<=end?calculateDiyanetWeekTrial({...p,date,observations}):result;
  const day=Date.parse(date)/86400000;
  if(train&&i===end)plan=returnRamp(p,day,result,trial);
  const test=i>0&&!study;
  for(const t of targets)if(test){t.days++;t.shifted+=+(offset!==0)}
  keys.forEach((key,j)=>{
   const a=minute(result[key].time),b=minute(trial[key].time),target=minute(ref[j]);
   if(j>0&&j<5)assert.equal(a,b);
   const raw=Math.abs(difference(a,target)),display=Math.abs(difference(a+offset,target)),both=Math.abs(difference(b+offset,target));
   const delta=(plan.get(day)?.[key]??trial[key].utcMinute)-trial[key].utcMinute;
   const ramp=Math.abs(difference(b+delta+offset,target));
   for(const t of targets)for(let k=0;k<4;k++){
    t.annual[j][k]+=+(raw<=k);
    if(!test)continue;
    t.ramp[j][k]+=+(ramp<=k);t.rampGain[j][k]+=+(both>k&&ramp<=k);t.rampLoss[j][k]+=+(both<=k&&ramp>k);
    t.base[j][k]+=+(raw<=k);
    t.clock[j][k]+=+(display<=k);
    t.combined[j][k]+=+(both<=k);
    t.gain[j][k]+=+(display>k&&both<=k);
    t.loss[j][k]+=+(display<=k&&both>k);
   }
  });
 }
 if(bias||site.combined.some(c=>c[3]<site.days))sites.push(site);
}
for(const [region,t] of Object.entries(groups)){
 assert.deepEqual(t.annual,summary[region].current.map(c=>c.slice(1)));
 assert.equal(t.days,t.sites*364-7*t.trained);
 console.log(region,t.days,t.shifted,t.trained);
 for(const key of ["base","clock","combined","gain","loss","rampGain","rampLoss"])console.log(key,t[key].map(c=>c[1]+"/"+c[3]).join(" "));
}
console.log(sites.map(s=>[s.city,s.rampGain[0],s.rampGain[5],s.rampLoss[0],s.rampLoss[5]]));
writeFileSync(new URL("combined-noon.json",folder),JSON.stringify({groups,sites})+"\n");
