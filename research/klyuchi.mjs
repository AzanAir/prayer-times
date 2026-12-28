// Offline. Use public map centres and integer Qibla metadata, never fit a point to prayer clocks.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {solar} from "./summer-trial.mjs";
import {inverse} from "./reference-distance.mjs";
const read=p=>JSON.parse(readFileSync(p));
const p=read(new URL("../../location-catalog/locations.json",import.meta.url)).find(p=>p.id==="9QUML");
const original=[p.latitude,p.longitude];
assert.deepEqual(original,[51.50059,71.43529]);
const {old:days,current}=read(process.argv[2])[p.id];
assert.ok(!current&&days.length===365);
const service=read(process.argv[3]);
assert.equal(service.id,"14887");
assert.equal(service.name,"KLYUCHI");
assert.equal(service.country,"KAZAKISTAN");
assert.equal(+service.distanceToKaaba,4315);
assert.equal(+service.geographicQiblaAngle,231);
const start=Date.UTC(2027,0,1)/86400000;
const probe=Date.UTC(2027,4,23)/86400000;
const limit=solar(probe,0,0,16).depth-18;
const pts={catalog:original,yandex:[51.496306,71.437193],dms:[51+29/60+51/3600,71+26/60+8/3600]};
const models={};
for(const ellipsoid of [false,true]){
 const name=ellipsoid?"WGS84":"sphere";
 const sides=models[name]={south:{count:0},north:{count:0}};
 // Same integer result under truncation AND nearest-integer rounding.
 for(let i=-80;i<=80;i++)for(let j=-120;j<=120;j++){
  const candidate=[original[0]+i/2000,original[1]+j/2000];
  const distance=i===0&&j===0?0:inverse(candidate,original,ellipsoid).km;
  if(distance>4)continue;
  const {angle,km}=inverse(candidate,undefined,ellipsoid);
  if(angle<231||angle>=231.5||km<4315||km>=4315.5)continue;
  const side=candidate[0]>limit?"north":"south";
  const info=sides[side];
  info.count++;
  if(info.distance===undefined||distance<info.distance){
   Object.assign(info,{distance,km,angle});
   pts[name+"-"+side]=candidate;
  }
 }
 for(const v of Object.values(sides))assert(v.count>0);
}
const events=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(-2));
const dist=d=>Math.abs((d+3600)%1440-720);
function daily([latitude,longitude]){
 return days.map(([date,...expected],i)=>{
  assert.equal(Date.parse(date)/86400000,start+i);
  const out=calculateDiyanetEstimate({...p,latitude,longitude,date,diyanetProfile:"world",polar:"seasonal"});
  return events.map((k,j)=>minute(out[k].time)-minute(expected[j]));
 });
}
const base=daily(original);
const points=[];
for(const [key,coords] of Object.entries(pts)){
 const [lat,lon]=coords;
 const first=days.findIndex((_,i)=>!Number.isFinite(solar(start+i,lat,lon,16).times[0]));
 const result=daily(coords);
 const metrics=events.map((event,j)=>{
  const pass=[0,0,0,0],loss=[0,0,0,0],gain=[0,0,0,0];
  result.forEach((v,i)=>{
   for(let k=0;k<=3;k++){
    const now=dist(v[j])<=k,was=dist(base[i][j])<=k;
    pass[k]+=+now;loss[k]+=+(was&&!now);gain[k]+=+(!was&&now);
   }
  });
  return {event,pass,gain,loss};
 });
 points.push({key,coords,distance:key==="catalog"?0:inverse(coords,original,true).km,
  last:days[first-1][0],metrics});
}
writeFileSync(new URL("../site/calendar/review/klyuchi.json",import.meta.url),JSON.stringify({id:p.id,limit,models,points})+"\n");
