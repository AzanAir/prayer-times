// Fixed 2027 archive. Score individual calendars before pooling days by region.
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
import {byCode} from "./continent-groups.mjs";
const json=p=>JSON.parse(readFileSync(p));
const review=new URL("../site/calendar/review/",import.meta.url);
const get=p=>json(new URL(p+".json",review));
const archive=json(process.argv[2]);
const points=new Map(json(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const revised=new Set(get("annual-clock-refresh").sites.map(s=>s.id));
const verified=get("verified-clocks");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
import A from "../dist/vendor/adhan/Astronomical.js";
assert.equal(createHash("sha256").update(readFileSync(process.argv[2])).digest("hex"),"8de6a5bf3ba0acf3199c13232d509a446174efa9c065f1737a5d5caba5a86390");
const pair=json("test-data/private/swarm/az38/pair.json");
assert.deepEqual(pair["11620"],archive["64C6Y"].old);
const rad=Math.PI/180;
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const diff=(a,b)=>(a-b+3600)%1440-720;
// Only January or December sunrise, noon and sunset enter the fit. Use the same fixed
// declination and margins as the calendar model, never a twilight observation.
function fit(p,samples,policy){
 const changes=[],widths=[];
 for(const [date,rise,noon,set,offset] of samples){
  const t=(Date.parse(date)/86400000-10957.5)/36525;
  const m=A.meanSolarLongitude(t);
  const lon=(m+A.solarEquationOfTheCenter(t,A.meanSolarAnomaly(t)))*rad;
  const tilt=A.apparentObliquityOfTheEcliptic(t,A.meanObliquityOfTheEcliptic(t))*rad;
  const dec=Math.asin(Math.sin(tilt)*Math.sin(lon));
  const eq=m-Math.atan2(Math.sin(lon)*Math.cos(tilt),Math.cos(lon))/rad;
  const transit=720-4*(p.longitude+eq-360*Math.round(eq/360))+offset;
  changes.push(diff(noon-5,transit));
  if(policy==="noon")continue;
  changes.push(diff((rise+set)/2,transit),diff((rise+set)/2,transit));
  widths.push([dec,(set-rise)/2-7]);
 }
 if(policy==="noon"){
  const shift=mean(changes);
  if(Math.abs(shift)>2)return null;
  return {latitude:p.latitude,longitude:p.longitude-(Math.abs(shift)>.25?shift/4:0)};
 }
 const width=lat=>mean(widths.map(([d,w])=>4/rad*Math.acos((Math.sin(-.833*rad)-Math.sin(lat*rad)*Math.sin(d))/(Math.cos(lat*rad)*Math.cos(d)))-w));
 let a=p.latitude-.5,b=p.latitude+.5;
 const longitude=p.longitude-mean(changes)/4;
 if(Math.abs(longitude-p.longitude)>.5||!(width(a)>=0&&width(b)<=0))return null;
 for(let i=0;i<32;i++){
  const mid=(a+b)/2;
  if(width(mid)>0)a=mid;else b=mid;
 }
 return {latitude:(a+b)/2,longitude};
}
const run=(p,date)=>calc({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"moving-sun-first"});
import {missingModelDawn} from "../dist/turkey.js";
const output={keys};
const transit=json("test-data/private/swarm/transit41.json");
const baseline=new Map();
for(const month of [1,12])for(const policy of ["free","fixed","stable","noon","meridian"]){
const sites=[];
for(const [id,r] of Object.entries(archive)){
 const p=points.get(id),region=byCode[p.countryCode];
 if(!["AS","OC"].includes(region))continue;
 const rows=id==="64C6Y"?pair["33439"]:revised.has(id)?r.current:r.old;
 const periods=verified.sites.find(s=>s.id===id)?.periods??[];
 assert.equal(rows.length,365);
 const obs=rows.map(([date,...clocks],i)=>{
  assert.equal(Date.parse(date),Date.UTC(2027,0,i+1));
  const shift=periods.find(s=>date>=s.start&&date<=s.end)?.shift??0;
  return clocks.map(t=>minute(t)-shift);
 });
 if(!baseline.has(id))baseline.set(id,rows.map(([date])=>run(p,date)));
 const base=baseline.get(id);
 const start=month===1?0:334;
 const noonOnly=policy==="noon"||policy==="meridian";
 const samples=rows.slice(start,start+31).map(([date],index)=>{
  const i=start+index;
  const e=base[i].dhuhr;
  return [date,noonOnly?null:obs[i][1],obs[i][2],noonOnly?null:obs[i][4],minute(e.time)-(e.utcMinute-Date.parse(date)/60000)];
 });
 let point;
 if(policy==="meridian"){
  const shift=transit[id][month];
  assert.ok(Number.isFinite(shift));
  point=Math.abs(shift)>2?null:{latitude:p.latitude,longitude:p.longitude-(Math.abs(shift)>.25?shift/4:0)};
 }else point=fit(p,samples,policy);
 if(point&&policy!=="free"&&!noonOnly){
  const missing=(q,i)=>missingModelDawn(Date.UTC(2027,0,i+1)/86400000,q.latitude,q.longitude);
  if(policy==="fixed"||rows.some((_,i)=>missing(p,i)!==missing(point,i)))point.latitude=p.latitude;
 }
 const residuals=[];
 const stats=keys.map(()=>({n:0,before:0,after:0,gain:0,loss:0,exactGain:0,exactLoss:0}));
 for(const [i,[date]] of rows.entries()){
  const alt=point?(point.longitude===p.longitude&&point.latitude===p.latitude?base[i]:run({...p,...point},date)):null;
  for(const [j,key] of keys.entries()){
   if(i>=start&&i<start+31&&(noonOnly?j===2:[1,2,4].includes(j)))continue;
   const s=stats[j],x=Math.abs(diff(minute(base[i][key].time),obs[i][j]));
   s.n++;s.before+=+(x<=1);
   if(!alt)continue;
   const y=Math.abs(diff(minute(alt[key].time),obs[i][j]));
   if(y>1&&noonOnly)residuals.push([date,key,y]);
   s.after+=+(y<=1);s.gain+=+(x>1&&y<=1);s.loss+=+(x<=1&&y>1);
   s.exactGain+=+(x>0&&y===0);s.exactLoss+=+(x===0&&y>0);
  }
 }
 sites.push({id,region,residuals,changed:!!point&&point.longitude!==p.longitude,city:p.city,point:point&&[point.latitude,point.longitude].map(v=>+v.toFixed(5)),stats});
}
assert.equal(sites.length,272);
const groups={};
for(const region of ["AS","OC"]){
 const all=sites.filter(s=>s.region===region),valid=all.filter(s=>s.point);
 groups[region]={total:all.length,available:valid.length,changed:valid.filter(s=>s.changed).length,events:keys.map((k,i)=>Object.fromEntries(Object.keys(valid[0].stats[i]).map(field=>[field,valid.reduce((sum,s)=>sum+s.stats[i][field],0)])))};
}
const exceptions=sites.filter(s=>!s.point||s.residuals.length||((policy==="noon"||policy==="meridian")&&s.changed)||s.stats.some(e=>e.before<.99*e.n||e.after<.99*e.n||e.loss));
output[policy+month]={groups,exceptions};
}
writeFileSync(new URL("january-geometry.json",review),JSON.stringify(output)+"\n");
