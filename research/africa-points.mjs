// Offline comparison. Bearing and distance are never inputs to the production calculator.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {inverse} from "./reference-distance.mjs";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {byCode} from "./continent-groups.mjs";
const [archive,details,december]=process.argv.slice(2);
const read=p=>JSON.parse(readFileSync(p));
const folder=new URL("../site/calendar/review/",import.meta.url);
const catalog=new Map(read(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const africa=read(new URL("spring-week.json",folder)).groups.AF;
const kaaba=[21.4225,39.8262];
// Local inverse of the bearing/distance map near the catalog. No times or winter fits.
function solve(origin,angle,km,ellipsoid){
 const point=[...origin],step=1e-5;
 const evaluate=(dlat,dlon)=>inverse([point[0]+dlat,point[1]+dlon],kaaba,ellipsoid);
 for(let i=0;i<15;i++){
  const c=evaluate(0,0),x=evaluate(step,0),y=evaluate(0,step);
  const a=x.angle-c.angle,b=y.angle-c.angle,u=x.km-c.km,v=y.km-c.km;
  const det=a*v-b*u,da=angle-c.angle,dk=km-c.km;
  if(Math.abs(da)<1e-8&&Math.abs(dk)<1e-6)return point;
  assert.ok(Math.abs(det)>1e-13);
  point[0]+=step*(da*v-b*dk)/det;
  point[1]+=step*(a*dk-u*da)/det;
 }
 throw new Error("No local solution");
}
const bounds=a=>[Math.min(...a),Math.max(...a)];
function range(id,angle,km){
 const {latitude,longitude}=catalog.get(id),origin=[latitude,longitude];
 const result={id,angle,km};
 for(const ellipsoid of [false,true]){
  const values=[];
  for(let i=-2;i<=4;i++)for(let j=-2;j<=4;j++){
   const point=solve(origin,angle+i/4,km+j/4,ellipsoid);
   if(!ellipsoid){
    const rad=Math.PI/180;
    const lon=kaaba[1]-Math.asin(Math.sin((km+j/4)/6371)*Math.sin((angle+i/4)*rad)/Math.cos(kaaba[0]*rad))/rad;
    assert.ok(Math.abs(lon-point[1])<1e-6);
   }
   values.push(4*(longitude-point[1]));
  }
  result[ellipsoid?"wgs84":"sphere"]=bounds(values);
 }
 const [lo,hi]=bounds([...result.sphere,...result.wgs84]);
 // Require every tested interpretation to imply a shift beyond one minute.
 result.shift=lo>1||hi< -1?Math.round((lo+hi)/2):0;
 return result;
}
const signals=read(details).map(({id,service})=>range(id,service.angle,service.km));
assert.equal(new Set(signals.map(s=>s.id)).size,13);
const h=signals.find(s=>s.id==="TMBJ3");
assert.equal(h.angle,337);assert.equal(h.km,1434);
const pageAngle=range(h.id,342,h.km);
console.log(signals.filter(r=>r.shift),pageAngle);
const abuja="M3M6P";
const maps={
 [abuja]:{un:[9.21446808038,7.1690038878],territory:[8.8333,7.1667],geonames:[9.05785,7.49508]},
 [h.id]:{getty:[9.5167,44.0333],clock:h.shift,page:pageAngle.shift,early:-5,late:-3}
};
const records=read(archive);
const decemberData=readFileSync(december,"utf8").trim().split(/\r?\n/).map(s=>s.split(","));
assert.deepEqual(decemberData.map(r=>r[0]),Array.from({length:31},(_,i)=>'2026-12-'+String(i+1).padStart(2,'0')));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0,0]);
const bucket=()=>({days:0,counts:empty(),gain:empty(),loss:empty()});
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
function compare(id,rows){
 const p=catalog.get(id);
 const controls={catalog:[p.latitude,p.longitude],...maps[id]};
 const results={};
 for(const [name,point] of Object.entries(controls)){
  const [latitude,longitude]=Array.isArray(point)?point:controls.catalog;
  const shift=Array.isArray(point)?0:point;
  const result=results[name]=bucket();
  if(name!=="catalog"&&Array.isArray(point))result.km=inverse(controls.catalog,point).km;
  for(const [date,...fields] of rows){
   assert.equal(fields.length,6);
   const options={...p,date,diyanetProfile:"world",polar:"seasonal"};
   const base=calculateDiyanetEstimate(options),trial=calculateDiyanetEstimate({...options,latitude,longitude});
   result.days++;
   keys.forEach((key,i)=>{
    assert.match(fields[i],/^([01]\d|2[0-3]):[0-5]\d$/);
    const ref=minute(fields[i]);
    for(let n=0;n<4;n++){
     const a=Math.abs(minute(base[key].time)-ref)<=n,b=Math.abs(minute(trial[key].time)+shift-ref)<=n;
     result.counts[i][n]+=+b;result.gain[i][n]+=+(!a&&b);result.loss[i][n]+=+(a&&!b);
    }
   });
  }
  console.log(id,name,result.days,result.counts.map(c=>c[1]),result.counts.reduce((n,c)=>n+c[0],0),result.loss.reduce((n,c)=>n+c[0],0),result.km);
 }
 return results;
}
const checks=Object.fromEntries([abuja,h.id].map(id=>[id,compare(id,records[id].old)]));
const prior=compare(abuja,decemberData);
const sites=Object.keys(records).filter(id=>byCode[catalog.get(id).countryCode]==="AF");
assert.equal(sites.length,59);
const baseline=empty();
for(const id of sites){
 const p=catalog.get(id),rows=records[id].old;
 assert.equal(rows.length,365);
 rows.forEach(([date,...fields],day)=>{
  assert.equal(date,new Date(Date.UTC(2027,0,day+1)).toISOString().slice(0,10));
  const result=calculateDiyanetEstimate({...p,date,diyanetProfile:"world",polar:"seasonal"});
  keys.forEach((k,i)=>{
   const delta=minute(result[k].time)-minute(fields[i]);
   for(let n=0;n<4;n++)baseline[i][n]+=+(Math.abs(delta)<=n);
   if(!maps[id])assert.ok(Math.abs(delta)<=1);
  });
 });
}
assert.deepEqual(baseline,africa.base);
const digest=createHash("sha256").update(JSON.stringify(decemberData)).digest("hex");
writeFileSync(new URL("africa-points.json",folder),JSON.stringify({signals,pageAngle,checks,prior,digest,days:africa.days,baseline})+"\n");
