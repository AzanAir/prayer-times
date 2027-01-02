// Fixed points and source-labelled zones only. No catalog substitutions.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {calculatePrayerEvents,calculateTunisiaTimetableTrial,calculateJakimHistoricalZone,calculateJakim2027Trial} from "../dist/index.js";
const hash=b=>createHash("sha256").update(b).digest("hex");
const root="test-data/private/0.5.0/",review="site/calendar/review/";
const json=f=>JSON.parse(readFileSync(f));
const {events,methods}=json(root+"manifest.json");
const raw=json(review+"tolerance.json").methods;
const direct=json(review+"jakim-direct.json");
const next=json(review+"jakim-2027.json");
const sites={"INM Raoued":[358,531],"INM Gabès":[347,620],"INM Sousse":[348,621],"INM Kairouan":[357,630],"INM Sfax":[359,632],"INM Bizerte":[361,634],"INM Gafsa":[365,638]};
const minute=t=>{assert.match(t,/^([01]\d|2[0-3]):[0-5]\d$/);return 60*Number(t.slice(0,2))+Number(t.slice(-2))};
const zero=()=>[0,0,0,0];
const group=()=>events.map(key=>({key,n:0,base:zero(),selected:zero(),full:zero(),lost:zero(),fullLost:zero(),worse:0,fullWorse:0}));
function inside(ring,x,y){
 let contained=false;
 for(let i=1;i<ring.length;i++){
  const [a,b]=ring[i-1],[c,d]=ring[i];
  if((b>y)!==(d>y)&&x<a+(y-b)*(c-a)/(d-b))contained=!contained;
 }
 return contained;
}
function matches(features,{longitude:x,latitude:y}){
 return features.filter(({geometry:g})=>(g.type==="Polygon"?[g.coordinates]:g.coordinates)
 .some(polygon=>polygon.every((ring,i)=>inside(ring,x,y)===(i===0))));
}
const districts=readFileSync("test-data/private/swarm/paired6/district.json");
assert.equal(hash(districts),"c0dae0a101ffcc0d8d4c3c760511cbad734f5821ee0a7332e19ae162fcbd1b9d");
const petaling=json(review+"selangor-codes.json").find(d=>d.area==="petaling");
assert.equal(petaling.code,"SGR03");
const data={},proof=[];
for(const [method,year] of [["tunisia",2026],["jakim",2026],["jakim",2027]]){
 const folder=root+method+"/",meta=readFileSync(folder+"manifest.json");
 assert.equal(hash(meta),methods[method].sha256);
 const totals=data[method+year]=group();
 for(const {point,file,sha256} of JSON.parse(meta).entries){
  const id=point.id,zone=method==="jakim"?id:null;
  // SGR01 in 2027 denotes Hulu Selangor. The archived Shah Alam city is not in this area.
  const remap=year===2027&&id==="SGR01";
  if(remap)assert.deepEqual(matches(JSON.parse(districts).features,point).map(d=>d.id),["SGR-petaling"]);
  const sourceCode=remap?petaling.code:id;
  const bytes=readFileSync(year===2026?folder+file:root+"additional/jakim/"+sourceCode+"/2027.csv");
  if(year===2026)assert.equal(hash(bytes),sha256);
  const local=group(),source=[],rows=bytes.toString().trim().split(/\r?\n/);
  assert.equal(rows.shift(),["date",...events,...year===2026?["subtractMinutes"]:[]].join(","));
  if(zone)assert.equal(rows.length,365);
  for(const [i,line] of rows.entries()){
   const [date,...cells]=line.split(",");
   if(year===2026)assert.equal(cells.pop(),"0");
   assert.equal(cells.length,6);
   if(zone){
    assert.equal(date,new Date(Date.UTC(year,0,1+i)).toISOString().slice(0,10));
    source.push([date,...(year===2026?cells:cells.map(minute))]);
   }else if(sites[id]){
    const [region,place]=sites[id];
    const [a,b]=["prayer","solar"].map(kind=>{
     const {data:d}=json("test-data/private/swarm/inm69/"+place+"-"+date+"-"+kind+".json");
     assert.deepEqual([d.active,d.date,d.gouvernorat.id,d.delegation.id,+d.lat,+d.lng],[true,date+" 00:00",region,place,point.latitude,point.longitude]);
     return d;
    });
    assert.deepEqual(cells,[a.sobh,b.lever,a.dhohr,a.aser,a.magreb,a.isha]);
   }
   const opts={...point,date,method};
   const a=calculatePrayerEvents(opts);
   let b=a;
   if(id==="INM Gafsa"){
    assert.deepEqual([point.latitude,point.longitude,point.timezone],[34.421,8.787,"Africa/Tunis"]);
    b=calculateTunisiaTimetableTrial({date,site:"gafsa"});
   }
   if(["KTN01","KTN02"].includes(zone))b=calculatePrayerEvents({...opts,countryCode:"MY",jakimIshaZone:zone});
   const otherSite={"INM Kairouan":"kairouan","INM Bizerte":"bizerte"}[id];
   const c=otherSite?calculateTunisiaTimetableTrial({date,site:otherSite}):!zone?b:year===2026?calculateJakimHistoricalZone({date,zone}):calculateJakim2027Trial({date,area:remap?petaling.area:zone,...remap&&{eSolatZone:sourceCode}});
   for(const [j,key] of events.entries()){
    if(!cells[j])continue;
    const [x,y,z]=[a,b,c].map(p=>{assert.equal(p[key].dayOffset,0);return Math.abs(minute(p[key].time)-minute(cells[j]))});
    if(zone&&key!=="isha")assert.deepEqual(a[key],b[key]);
    for(const r of [local[j],totals[j]]){
     r.n++;r.worse+=+(y>x);r.fullWorse+=+(z>x);
     for(let t=0;t<=3;t++){
      r.base[t]+=+(x<=t);r.selected[t]+=+(y<=t);r.full[t]+=+(z<=t);
      r.lost[t]+=+(x<=t&&y>t);r.fullLost[t]+=+(x<=t&&z>t);
     }
    }
   }
  }
  if(remap)assert.equal(hash(JSON.stringify(source.map(r=>r.slice(1)))),petaling.hash);
  else if(zone)assert.equal(hash(JSON.stringify(source)),year===2026?direct.find(r=>r.zone===zone).sha256:next.find(r=>r.zone===zone).digest);
  proof.push({id,sourceCode,year,sha256:hash(bytes),days:rows.length,local});
 }
 if(year===2026)assert.deepEqual(totals.map(r=>[r.n,...r.base]),raw[method]);
 console.log(method,year,totals.map(r=>[r.key,r.n,r.selected[3],r.selected[1],r.worse,r.full[1],r.fullWorse,r.fullLost[1]]));
}
writeFileSync(review+"points69.json",JSON.stringify({data,proof})+"\n");
