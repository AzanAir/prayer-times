import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {returnRamp} from "./return-week.mjs";
import {calculateDiyanetReturnTrial,calculateDiyanetEstimate,calculateDiyanetWeekTrial} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
const read=p=>JSON.parse(readFileSync(p));
const folder=new URL("../site/calendar/review/",import.meta.url);
const {edges}=read(new URL("last-dawn-jpl.json",folder));
const catalog=new Map(read(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const refs=read(process.argv[2]);
const minute=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
const date=i=>new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
const zero=()=>[0,0,0,0];
const bucket=()=>({days:0,missing:0,sites:0,events:[0,5].map(()=>({base:zero(),trial:zero(),gain:zero(),loss:zero()}))});
const trials=[];
for(const skip of [0,7,14,21]){
 const totals=bucket(),eligible=bucket(),changed=[];
 for(const {id,baseline:[first,last]} of edges){
  const start=first+skip;
  if(start+7>last)continue;
  const r=refs[id],point=calendarPoint(catalog,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":r.url});
  const rows=new Map((r.current??r.old).map(([d,...v])=>[d,v]));
  const observations=[];
  for(let i=start;i<start+7;i++){
   const ref=rows.get(date(i));
   if(ref)observations.push({date:date(i),fajr:ref[0],sunrise:ref[1],maghrib:ref[4],isha:ref[5]});
  }
  if(observations.length!==7){totals.missing+=364-last;continue}
  const base=i=>calculateDiyanetEstimate({...point,date:date(i),diyanetProfile:"world",polar:"seasonal"});
  const trial=calculateDiyanetWeekTrial({...point,date:date(last),observations});
  const plan=returnRamp(point,Date.parse(date(last))/86400000,base(last),trial);
  const site={...bucket(),id,city:point.city};
  if(plan.size)changed.push(site);
  totals.sites++;
  const supported=point.latitude<60;
  if(supported)eligible.sites++;
  else assert.equal(plan.size,0);
  const targets=supported?[site,totals,eligible]:[site,totals];
  for(let i=last+1;i<365;i++){
   const ref=rows.get(date(i));
   if(!ref){totals.missing++;if(supported)eligible.missing++;continue}
   const result=base(i),adjust=plan.get(Date.parse(date(i))/86400000);
   const actual=supported&&(skip===0||plan.size||i===last+1)?calculateDiyanetReturnTrial({...point,date:date(i),observations}):result;
   for(const key of ["sunrise","dhuhr","asr","maghrib"])assert.deepEqual(actual[key],result[key]);
   assert.deepEqual(actual.imsak,actual.fajr);
   for(const t of targets)t.days++;
   for(const [j,key] of ["fajr","isha"].entries()){
    const current=result[key],target=minute(ref[j?5:0]),diff=minute(current.time)-target;
    const delta=adjust?.[key]===undefined?0:adjust[key]-current.utcMinute;
    assert.equal(actual[key].utcMinute,current.utcMinute+delta,id+" "+date(i)+" "+key);
    assert.equal((minute(actual[key].time)-minute(current.time)-delta)%1440||0,0);
    const error=v=>Math.abs((v+2160)%1440-720);
    for(const t of targets)for(let n=0;n<4;n++){
     const a=error(diff)<=n,b=error(diff+delta)<=n;
     const c=t.events[j];
     c.base[n]+=+a;c.trial[n]+=+b;c.gain[n]+=+(!a&&b);c.loss[n]+=+(a&&!b);
    }
   }
  }
 }
 trials.push({skip,totals,eligible,changed});
 console.log(skip,totals.sites,totals.days,totals.missing,totals.events.map(e=>[e.gain,e.loss]));
 for(const s of changed)if(s.events.some(e=>e.loss.some(Boolean)))console.log(s.city,s.events.map(e=>e.loss));
}
writeFileSync(new URL("return-global.json",folder),JSON.stringify(trials)+"\n");
