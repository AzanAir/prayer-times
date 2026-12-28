// Run from research with the offline reference file. Writes the aggregate site report.
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetSpringTrial as onset,calculateDiyanetEstimate as calc,
 calculateDiyanetWeekTrial as summer,calculateDiyanetReturnTrial as autumn} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
import {byCode} from "./continent-groups.mjs";
const json=p=>JSON.parse(read(p));
const get=p=>json("../site/calendar/review/"+p+".json");
const archive=json(process.argv[2]);
const points=new Map(json("../../location-catalog/locations.json").map(p=>[p.id,p]));
const independent=get("spring-independent"),transition=get("transition").archive;
const revised=new Set(get("annual-clock-refresh").sites.map(s=>s.id));
const verified=get("verified-clocks");
const edges=new Map(get("last-dawn-jpl").edges.map(e=>[e.id,e.baseline]));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const gap=(a,b)=>Math.abs((a-b+2160)%1440-720);
const clock=v=>new Date((v+1440)*60000).toISOString().slice(11,16);
const days=[0,1,2,3],zeros=()=>keys.map(()=>days.map(()=>0));
const bucket=()=>({original:zeros(),direct:zeros(),locations:0,days:0,replayed:0,weekDays:0,midnightDays:0,overlap:0,gain:zeros(),loss:zeros(),midnightGain:zeros(),midnightLoss:zeros()});
const groups={AS:bucket(),OC:bucket(),world:bucket()};
const result={year:2027,events:keys,tolerances:days,groups,sites:[]};
for(const [id,r] of Object.entries(archive)){
 const p=calendarPoint(points,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":r.url});
 const rows=revised.has(id)?r.current:r.old,region=byCode[p.countryCode];
 const targets=[groups.world,groups[region]].filter(Boolean);
 const unique=new Set(rows.map(t=>t[0]));
 assert.equal(unique.size,rows.length);
 for(const t of targets){t.locations++;t.days+=rows.length;}

 const periods=verified.sites.find(s=>s.id===id)?.periods??[];
 const [start,end]=edges.get(id)??[0,-1];
 const eligible=start>0&&end>=start+7&&p.latitude>0&&p.latitude<60;
 const site={id,region,days:rows.length,weekDays:0,midnightDays:0};
 const rec=new Map();
 const estimates=rows.map(([date])=>calc({...p,date,diyanetProfile:"world",polar:"seasonal"}));
 const pre=rows.map(([date])=>calc({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"pre-midnight"}));
 for(const [i,[date,...clocks]] of rows.entries()){
  const shift=periods.find(s=>date>=s.start&&date<=s.end)?.shift??0;
  const ref=clocks.map(s=>minute(s)-shift);
  const d=(Date.parse(date)-Date.UTC(2027,0,1))/86400000;
  assert.ok(Number.isInteger(d)&&d>=0&&d<365);
  const base=estimates[i],mid=pre[i];
  let week=base;
  if(eligible&&d>=start-60){
   const spring=d<=start+6;
   const observations=Array.from({length:7},(_,k)=>rec.get((spring?d-7:start)+k));
   if(observations.every(Boolean)){
    const fn=spring?onset:d<=end?summer:autumn;
    week=fn({...p,date,observations,...(spring?{onset:"independent"}:{})});
   }
  }
  rec.set(d,{date,fajr:clock(ref[0]),sunrise:clock(ref[1]),maghrib:clock(ref[4]),isha:clock(ref[5])});
  const changed=keys.some(k=>week[k].utcMinute!==base[k].utcMinute);
  const moved=mid.fajr.utcMinute!==base.fajr.utcMinute;
  if(changed)site.weekDays++;
  if(moved)site.midnightDays++;
  for(const t of targets){
   t.replayed++;t.weekDays+=+changed;t.midnightDays+=+moved;t.overlap+=+(changed&&moved);
  }
  assert.ok(!(changed&&moved),id+" "+date);
  const final=moved?mid:week;
  assert.deepEqual(final.imsak,final.fajr);
  for(const k of keys.slice(1))assert.deepEqual(mid[k],base[k]);
  for(const k of keys.slice(1,5))assert.deepEqual(final[k],base[k]);
  if(i&&final.fajr.utcMinute<=site.prev){
   assert.ok(base.fajr.utcMinute<=site.prior);
   result.priorOverlaps=(result.priorOverlaps??0)+1;
  }
  site.prior=base.isha.utcMinute;
  site.prev=final.isha.utcMinute;
  for(const [j,k] of keys.entries()){
   const [x,w,y]=[base,week,final].map(e=>gap(minute(e[k].time),ref[j]));
   for(const n of days)for(const t of targets){
    t.original[j][n]+=+(x<=n);t.direct[j][n]+=+(y<=n);
    t.gain[j][n]+=+(x>n&&y<=n);
    t.loss[j][n]+=+(x<=n&&y>n);
    t.midnightGain[j][n]+=+(w>n&&y<=n);
    t.midnightLoss[j][n]+=+(w<=n&&y>n);
   }
  }
 }
 delete site.prev;delete site.prior;
 if(site.weekDays||site.midnightDays)result.sites.push(site);
}
for(const [region,t] of Object.entries(groups)){
 const x=independent.groups[region];
 assert.equal(t.days,x.days);
 assert.deepEqual(x.base,verified.summary[region].verified.map(([n,...rest])=>{assert.equal(n,t.days);return rest;}));
 t.base=x.base;t.independent=x.trial;
 t.combined=t.base.map((r,j)=>r.map((v,n)=>{
  assert.equal(t.gain[j][n]-t.midnightGain[j][n],x.gain[j][n]);
  assert.equal(t.loss[j][n]-t.midnightLoss[j][n],x.loss[j][n]);
  const final=v+t.gain[j][n]-t.loss[j][n];
  assert.equal(final,x.trial[j][n]+t.midnightGain[j][n]-t.midnightLoss[j][n]);
  return final;
 }));
 assert.equal(t.replayed,t.days);assert.deepEqual(t.original,t.base);assert.deepEqual(t.direct,t.combined);
 assert.ok(t.loss.flat().every(v=>v===0));
 console.log(region,t.locations,t.days,t.replayed,t.weekDays,t.midnightDays,t.overlap,t.combined.map(r=>r[1]),t.gain[0],t.gain[5]);
}
const w=groups.world;
assert.deepEqual({locations:w.locations,days:w.days,changed:w.midnightDays,won:w.midnightGain[0][1],lost:w.midnightLoss[0][1]},transition);
assert.deepEqual(result.sites.filter(r=>r.midnightDays).map(r=>r.id),["7JHLD"]);
writeFileSync("../site/calendar/review/combined-forecast.json",JSON.stringify(result)+"\n");
