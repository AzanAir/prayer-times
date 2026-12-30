// Offline only. Compare the archived observations with independent place names and polygons.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {inverse} from "./reference-distance.mjs";
const read=p=>readFileSync(p,"utf8");
const review="site/calendar/review/";
const id="TMBJ3";
const p=JSON.parse(read("../location-catalog/locations.json")).find(r=>r.id===id);
const raw=read("test-data/private/swarm/paired6/diyanet-2027.json");
const hash=s=>createHash("sha256").update(s).digest("hex");
assert.equal(hash(raw),"8de6a5bf3ba0acf3199c13232d509a446174efa9c065f1737a5d5caba5a86390");
const days=JSON.parse(raw)[id].old;
assert.equal(days.length,365);
const boundary=read("test-data/private/swarm/africa48/adm2.json");
assert.equal(hash(boundary),"aa6981f724a2cafe7f989a0779e5b5fa1185a130c4667284f79296bb6c3fba95");
const districts=JSON.parse(boundary).features;
assert.equal(districts.length,91);
function inRing(ring,[lat,lon]){
 let inside=false;
 for(let i=1;i<ring.length;i++){
  const [x,y]=ring[i-1],[u,v]=ring[i];
  if((y>lat)!==(v>lat)&&lon<x+(lat-y)*(u-x)/(v-y))inside=!inside;
 }
 return inside;
}
function district(point){
 const hits=districts.filter(f=>f.geometry.coordinates.some(([outer,...holes])=>inRing(outer,point)&&!holes.some(r=>inRing(r,point))));
 if(!hits.length)return "Outside district polygons";
 assert.equal(hits.length,1);
 const {adm1_name,adm2_name}=hits[0].properties;
 return adm1_name+" / "+adm2_name;
}
const east=Math.max(...districts.find(r=>r.properties.adm2_name==="Hargeysa").geometry.coordinates.flat(2).map(c=>c[0]));
const catalog=[p.latitude,p.longitude];
const report={id,source:"OCHA Somalia, COD-AB admin 2, CC BY-IGO",sha256:hash(boundary),east,places:{},scenarios:{}};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=s=>60*parseInt(s)+Number(s.slice(-2));
const predictions=createHash("sha256");
for(const [name,point] of Object.entries({catalog,loc:[9+33/60+36/3600,44+3/60+54/3600],namesake:[0.44731,42.70325],eastDegree:[p.latitude,p.longitude+1]})){
 const counts=keys.map(()=>[0,0,0,0]);
 const [latitude,longitude]=point;
 for(const [date,...clocks] of days){
  const events=calculateDiyanetEstimate({...p,latitude,longitude,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"moving-sun-first"});
  predictions.update([name,date,...keys.map(k=>events[k].utcMinute)].join(",")+"\n");
  keys.forEach((key,j)=>{
   const delta=Math.abs(minute(events[key].time)-minute(clocks[j]));
   for(let n=0;n<4;n++)counts[j][n]+=+(delta<=n);
  });
 }
 report.places[name]={point,district:district(point),km:name==="catalog"?0:+inverse(catalog,point,true).km.toFixed(3),counts};
 console.log(name,report.places[name]);
}
report.predictions=predictions.digest("hex");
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
const prior=JSON.parse(read(review+"africa-points.json"));
for(const h of [prior.signals.find(r=>r.id===id),prior.pageAngle]){
 const counts={},longitudes=[];
 for(const ellipsoid of [false,true]){
  const shifts=[];
  for(let i=-2;i<=4;i++)for(let j=-2;j<=4;j++){
   const point=solve(catalog,h.angle+i/4,h.km+j/4,ellipsoid);
   const name=district(point);
   counts[name]=(counts[name]??0)+1;
   longitudes.push(point[1]);
   shifts.push(4*(p.longitude-point[1]));
  }
  assert.deepEqual(bounds(shifts),ellipsoid?h.wgs84:h.sphere);
 }
 report.scenarios[h.angle]={longitudes:bounds(longitudes),counts};
}
console.log(report.scenarios,east);
writeFileSync(review+"africa48.json",JSON.stringify(report,null,2)+"\n");
