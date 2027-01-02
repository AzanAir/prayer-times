// Fixed points and all settlements in the OCHA district. No geographic fitting.
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {inverse} from "./reference-distance.mjs";
import {calculateDiyanetEstimate} from "../dist/index.js";
import A from "../dist/vendor/adhan/Astronomical.js";
const input=(name,expected)=>{
 const b=readFileSync("test-data/private/swarm/"+name);
 assert.equal(createHash("sha256").update(b).digest("hex"),expected);
 return JSON.parse(b);
};
const archive=input("paired6/diyanet-2027.json","8de6a5bf3ba0acf3199c13232d509a446174efa9c065f1737a5d5caba5a86390").TMBJ3.old;
const polygon=input("africa48/adm2.json","aa6981f724a2cafe7f989a0779e5b5fa1185a130c4667284f79296bb6c3fba95").features.find(r=>r.properties.adm2_name==="Hargeysa");
const points=JSON.parse(execFileSync(process.argv[2]??"python3",["-B","research/hargeisa63.py"],{maxBuffer:8e6}));
const p=JSON.parse(readFileSync("../location-catalog/locations.json")).find(r=>r.id==="TMBJ3");
assert.deepEqual([p.latitude,p.longitude,p.countryCode,p.timezone],[9.5612168,44.0669251,"SO","Africa/Mogadishu"]);
const origin=[p.latitude,p.longitude];
const district=points.filter(r=>r.district==="Hargeysa");
assert.equal(district.length,431);
const named=points.filter(r=>/harg[ae][iy]?s/i.test(r.name+" "+r.alias));
assert.equal(named.length,2);
const east=district.reduce((a,b)=>a.lon>b.lon?a:b);
const [ring]=polygon.geometry.coordinates[0];
assert.deepEqual(ring[0],ring.at(-1));
const vertices=ring.slice(1).map(([lon,lat])=>({lon,lat}));
const furthest=vertices.reduce((a,b)=>a.lon>b.lon?a:b);
const distance=(r,o=origin)=>r.lat===o[0]&&r.lon===o[1]?0:inverse(o,[r.lat,r.lon],true).km;
const shifted=[p.latitude,p.longitude+1];
const nearest=points.map(r=>({...r,km:distance(r,shifted)})).sort((a,b)=>a.km-b.km)[0];
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const rows=archive.map(([date,...clocks],i)=>{
 assert.equal(Date.parse(date),Date.UTC(2027,0,1+i));
 return {date,ref:clocks.map(minute)};
});
assert.equal(rows.length,365);
function score({lat,lon}){
 const options={...p,latitude:lat,longitude:lon,diyanetProfile:"world",polar:"seasonal"};
 const hits=keys.map(()=>[0,0,0,0]);
 for(const {date,ref} of rows){
  const e=calculateDiyanetEstimate({...options,date});
  for(const [i,k] of keys.entries()){
   const d=Math.abs(minute(e[k].time)-ref[i]);
   for(let j=0;j<=3;j++)hits[i][j]+=+(d<=j);
  }
 }
 return hits;
}
function probe(r){
 const hits=score(r);
 return {name:r.name,district:r.district,point:[r.lat,r.lon],km:+distance(r).toFixed(3),hits};
}
const controls={
 catalog:probe({lat:p.latitude,lon:p.longitude}),
 city:probe(named.find(r=>r.district==="Hargeysa")),
 other:probe(named.find(r=>r.district==="Jilib")),
 mosque:probe({lat:9.5611481,lon:44.0712143}),
 gis:probe({lat:9+34/60,lon:44+4/60}),
 drainage:probe({lat:9+34.249/60,lon:44+3.372/60}),
 east:probe(east),vertex:probe(furthest),
 nearest:probe(nearest)
};
function sweep(list){
 const count=[1,2,3].map(t=>({t,pass:0,passes:keys.map(()=>0),closestKm:null}));
 for(const point of list){
  const hits=score(point);
  for(const r of count){
   const ok=hits.map(a=>a[r.t]>=362);
   ok.forEach((v,i)=>r.passes[i]+=+v);
   if(ok.every(Boolean)){
    r.pass++;
    r.closestKm=Math.min(r.closestKm??Infinity,+distance(point).toFixed(3));
   }
  }
 }
 return {n:list.length,count};
}
const settlements=sweep(district),boundary=sweep(vertices);
// Dhuhr before rounding equals a date constant minus four times east longitude.
// The fourth largest lower bound is necessary for at least 362 of 365 days.
const deg=Math.PI/180;
const december=[];
const zero=rows.map(({date,ref})=>{
 const T=(Date.parse(date)/86400000-10957.5)/36525;
 const m=A.meanSolarLongitude(T),e=deg*(m+A.solarEquationOfTheCenter(T,A.meanSolarAnomaly(T)));
 const tilt=deg*A.apparentObliquityOfTheEcliptic(T,A.meanObliquityOfTheEcliptic(T));
 if(date.startsWith("2027-12"))december.push({date,declination:Math.asin(Math.sin(tilt)*Math.sin(e))/deg,ref:ref[1]});
 const d=m-Math.atan2(Math.sin(e)*Math.cos(tilt),Math.cos(e))/deg;
 const base=720+5+180-4*(d-360*Math.round(d/360));
 assert.equal(Math.round(base-4*p.longitude),minute(calculateDiyanetEstimate({...p,date,diyanetProfile:"world",polar:"seasonal"}).dhuhr.time));
 return base-ref[2];
}).sort((a,b)=>b-a);
const minLongitude=[1,2,3].map(t=>(zero[3]-t-.5)/4);
// Clip the linear WGS84 polygon edges to a conservative, slightly larger
// half-plane. Its minimum latitude is attained at a vertex or edge crossing.
assert.equal(polygon.geometry.coordinates.length,1);
assert.equal(polygon.geometry.coordinates[0].length,1);
const cutoff=44.8111;
assert.ok(cutoff<minLongitude[0]);
const candidates=vertices.filter(v=>v.lon>=cutoff).map(v=>v.lat);
for(let i=1;i<ring.length;i++){
 const [x,y]=ring[i-1],[u,v]=ring[i];
 if((x-cutoff)*(u-cutoff)<0)candidates.push(y+(v-y)*(cutoff-x)/(u-x));
}
const south=Math.min(...candidates),eastLimit=furthest.lon;
const latitude=9.783,longitude=44.8977;
assert.ok(south>latitude&&eastLimit<longitude&&vertices.every(v=>v.lat>0&&v.lat<11));
// At h = −0.833°, d cos(H)/dφ has the sign of sin(h)sin(φ)−sin(δ).
// This is positive throughout this box in December. Sunrise = transit −4H−7
// is therefore earliest at its southeast corner (degrees, before rounding).
const exceptions=[];
for(const {date,declination,ref} of december){
 assert.ok(declination< -20);
 assert.ok(Math.sin(-.833*deg)*Math.sin(11*deg)-Math.sin(declination*deg)>0);
 const e=calculateDiyanetEstimate({...p,latitude,longitude,date,diyanetProfile:"world",polar:"seasonal"});
 const delta=minute(e.sunrise.time)-ref;
 if(delta>1)exceptions.push({date,delta});
}
assert.equal(december.length,31);
assert.ok(exceptions.length>=4);
const bound={cutoff,south,eastLimit,latitude,longitude,exceptions};
const result={keys,bound,total:points.length,controls,nearestKm:+nearest.km.toFixed(3),settlements,boundary,minLongitude};
for(const [k,r] of Object.entries(controls))console.log(k,r.name,r.km,r.hits[2],r.hits.map(e=>e[3]));
console.log(JSON.stringify({settlements,boundary,minLongitude}));
writeFileSync("site/calendar/review/hargeisa63.json",JSON.stringify(result)+"\n");
