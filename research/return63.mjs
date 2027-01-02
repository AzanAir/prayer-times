// Fixed 2027 rows, including all legible cells from Nuuk and Inuvik.
// Use UTC for model comparisons, published civil minutes for the scores.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {calendarPoint} from "./calendar-point.mjs";
const dest="site/calendar/review/";
function read(file,digest){
 const raw=readFileSync(file);
 if(digest)assert.equal(createHash("sha256").update(raw).digest("hex"),digest);
 return JSON.parse(raw);
}
const root="test-data/private/swarm/";
const archive=read(root+"paired6/diyanet-2027.json","8de6a5bf3ba0acf3199c13232d509a446174efa9c065f1737a5d5caba5a86390");
const polar=read(root+"polar40/verified.json","81ff675623ce680c4bfefea5c56218e8d22c082248d39bb4d510715b0437d7e6");
const pair=read(root+"az38/pair.json","b44097bd65472838ac181ee1a39ac89bedc9ae237594a6463f13d33f4fc8c970");
const points=new Map(read("../location-catalog/locations.json").map(p=>[p.id,p]));
const revised=new Set(read(dest+"annual-clock-refresh.json").sites.map(s=>s.id));
const verified=new Map(read(dest+"verified-clocks.json").sites.map(s=>[s.id,s.periods]));
const old=read(dest+"autumn-dawn.json");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const variants=["moving-sun-first","autumn-dawn","autumn-retain-close"];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const stats=()=>({n:0,base:[0,0,0,0],extended:[0,0,0,0],selected:[0,0,0,0],gain:[0,0,0,0],loss:[0,0,0,0],changed:0,worse:0});
const world=keys.map(stats),changed=[],pairs=Array.from({length:4},()=>[0,0,0]),recovered=[];
const count=y=>(Date.UTC(y+1,0,1)-Date.UTC(y,0,1))/86400000;
function run(p,dates){
 return variants.map(diyanetDawnTransition=>dates.map(date=>calc({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition})));
}
for(const [id,entry] of Object.entries(archive)){
 const p=calendarPoint(points,{id,url:id==="NMV5Q"?"https://namazvakitleri.diyanet.gov.tr/en-US/16010/":entry.url});
 const rows=polar[id]??(id==="64C6Y"?pair["33439"]:revised.has(id)?entry.current:entry.old);
 const periods=verified.get(id)??[];
 assert.equal(rows.length,365);
 const local=keys.map(stats);
 const forecasts=run(p,rows.map(r=>r[0]));
 for(const [i,[date,...clocks]] of rows.entries()){
  assert.equal(Date.parse(date),Date.UTC(2027,0,i+1));
  const shift=periods.find(r=>r.start<=date&&date<=r.end)?.shift??0;
  const [a,b,c]=forecasts.map(r=>r[i]);
  if(a.fajr.utcMinute!==c.fajr.utcMinute)assert.ok(i&&c.fajr.utcMinute>forecasts[2][i-1].isha.utcMinute&&c.fajr.utcMinute<c.sunrise.utcMinute);
  assert.equal(c.fajr.utcMinute,c.imsak.utcMinute);
  for(const [j,key] of keys.entries()){
   const diff=Math.abs(a[key].utcMinute-b[key].utcMinute);
   if(j)assert.equal(diff,0);
   assert.equal(c[key].utcMinute,(diff<=1?a:b)[key].utcMinute);
   if(clocks[j]===null){assert.equal(key,"maghrib");continue;}
   const ref=minute(clocks[j])-shift;
   const [x,y,z]=[a,b,c].map(r=>Math.abs((minute(r[key].time)-ref+2160)%1440-720));
   if(!x&&y)recovered.push({id,date,key,delta:y});
   for(const s of [local[j],world[j]]){
    s.n++;s.changed+=+(diff>1);s.worse+=+(z>x);
    for(let k=0;k<=3;k++){
     s.base[k]+=+(x<=k);s.extended[k]+=+(y<=k);s.selected[k]+=+(z<=k);
     s.gain[k]+=+(x>k&&z<=k);s.loss[k]+=+(x<=k&&z>k);
    }
   }
  }
 }
 if(local[0].changed)changed.push({id,...local[0]});
 for(const s of local)if(s.n===365)for(let k=0;k<=3;k++)
  for(const [i,model] of ["base","extended","selected"].entries())pairs[k][i]+=+(s[model][k]<362);
}
assert.equal(Object.keys(archive).length,750);
assert.deepEqual(world.map(s=>s.base),old.groups.world.base);
assert.deepEqual(world.map(s=>s.extended),old.groups.world.trial);
console.log(world[0],pairs,changed.length);
const years=[];
for(let year=2025;year<=2036;year++){
 const dates=Array.from({length:count(year)},(_,i)=>new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10));
 const result={year,sites:0,days:0,changed:0,maxJump:[0,0,0],minGap:1440};
 for(const p of points.values())if(p.latitude>=65){
  const models=run(p,dates);
  result.sites++;
  for(let i=0;i<dates.length;i++){
   const [base,extended,selected]=models.map(r=>r[i]);
   const delta=base.fajr.utcMinute-extended.fajr.utcMinute;
   result.days++;result.changed+=+(Math.abs(delta)>1);
   assert.equal(selected.fajr.utcMinute,(Math.abs(delta)>1?extended:base).fajr.utcMinute);
   for(const key of keys.slice(1))assert.equal(selected[key].utcMinute,base[key].utcMinute);
   if(!i||(!delta&&models[0][i-1].fajr.utcMinute===models[1][i-1].fajr.utcMinute))continue;
   for(const [k,r] of models.entries()){
    const step=r[i].fajr.utcMinute-r[i-1].fajr.utcMinute-1440;
    result.maxJump[k]=Math.max(result.maxJump[k],Math.abs(step));
   }
   const gap=selected.fajr.utcMinute-models[2][i-1].isha.utcMinute;
   assert.ok(gap>0&&selected.fajr.utcMinute<selected.sunrise.utcMinute);
   result.minGap=Math.min(result.minGap,gap);
  }
 }
 years.push(result);
}
console.log(years.map(r=>r.maxJump[2]));
writeFileSync(dest+"return63.json",JSON.stringify({points:changed.map(({id})=>{const {latitude,longitude,timezone,countryCode}=points.get(id);return {id,latitude,longitude,timezone,countryCode}}),keys,variants,world,changed,pairs,recovered,years},null,2)+"\n");
