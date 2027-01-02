import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const checked=(path,digest)=>{
 const b=read("test-data/private/"+path);
 assert.equal(hash(b),digest);
 return b.toString();
};
const pins=[
 "eb4bb602d31eb48f5f415dfc4bf85a9674f416b1de3627c82d7c84d01f80d155",
 "fe83be5745baa991c39049fb3cc81c4aaf8d34098cb184d46be59276fb95a9bb",
 "6529651f6e21196a55b995af39bbad122f40bf5e2e0d8246c267092e20e537bf",
 "d8221fdff1574073948260d97ddfb62e14c973a45681c06c8ed69eb264d2f9ce",
 "1cd5c65c8fb133406c7cb9fe63d7fb7216c023d0be56b83a9013dc7af980b78f",
 "32087e06d1ebd308a3c5e559b16e92da01f800d078f06433b8d38495ec55b430"
];
const links=[
 "https://calendar.ut.ac.ir/documents/2139738/46899016/Tehran1404.pdf/7e6f68c1-40fb-00a1-e45c-52a6a06b7b55?t=1738732909038",
 "https://calendar.ut.ac.ir/documents/2139738/7098005/Tehran1405.pdf/326ce4fc-cf06-a78d-9d40-e45af83612a4?t=1771052762738",
 "https://calendar.ut.ac.ir/documents/2139738/46899016/Mashhad1404.pdf/793eb773-d94f-a43b-ccf0-cb29bb824f5f?t=1738732901341",
 "https://calendar.ut.ac.ir/documents/2139738/7098005/Mashhad1405.pdf/0a7ea80c-ad03-5496-a983-3d55bd66b911?t=1771052758861",
 "https://calendar.ut.ac.ir/documents/2139738/46899016/Isfahan1404.pdf/714c8350-2c78-43ba-48c3-b51227703f99?t=1738732898013",
 "https://calendar.ut.ac.ir/documents/2139738/7098005/Isfahan1405.pdf/58eb35a1-928a-d23c-fb32-d9dc544dca8c?t=1771052768157"
];
const solar=JSON.parse(checked("swarm/iran94/ephem.json","d9e14fce16486eb4c116d09f2b1e07a8f38da00ef50019d7cb9c9f1de1e0b308"));
const catalog=JSON.parse(read("../location-catalog/locations.json"));
const archive=JSON.parse(checked("0.5.0/tehran/manifest.json",JSON.parse(read("test-data/private/0.5.0/manifest.json")).methods.tehran.sha256));
const persian=new Intl.DateTimeFormat("en-US-u-ca-persian",{day:"numeric",month:"numeric",year:"numeric",timeZone:"UTC"});
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>[0,0,0,0];
const minute=s=>{assert.match(s,/^([01]?\d|2[0-3]):[0-5]\d$/);return parseInt(s)*60+Number(s.slice(-2))};
const rows=[];
for(const [city,id,latitude,longitude] of [["Tehran","2MY67",35.70,51.42],["Mashhad","9TEVV",36.29,59.62],["Isfahan","J63MY",32.65,51.67]]){
 const point=catalog.find(p=>p.id===id);
 const prior=archive.entries.find(r=>r.point.id===id);
 const sample=new Map(checked("0.5.0/tehran/"+prior.file,prior.sha256).trim().split(/\r?\n/).slice(1).map(l=>{
  const [date,...cells]=l.split(",");
  assert.deepEqual([cells[3],cells[5],cells.pop()],["","","0"]);
  return [date,cells.map(s=>s?minute(s):null)];
 }));
 for(const year of [1404,1405]){
  const idx=rows.length,source=links[idx],sha256=pins[idx];
  assert.ok(source.includes("/"+city+year+".pdf/"));
  const lines=JSON.parse(checked("swarm/iran94/"+city+year+".json",sha256));
  assert.equal(lines.length,365);
  const scores=keys.map((key,j)=>({key,solar:counts(),official:[3,5].includes(j)?null:{station:counts(),catalog:counts(),worse:0}}));
  const forecasts=[],outliers=[];
  let overlap=0;
  const relay=keys.map((_,j)=>[3,5].includes(j)?null:counts());
  for(const [i,[day,...cells]] of lines.entries()){
   const d=new Date(Date.UTC(year+621,2,21+i)),date=d.toISOString().slice(0,10);
   const fields=Object.fromEntries(persian.formatToParts(d).map(p=>[p.type,+p.value]));
   assert.deepEqual([fields.year,fields.day],[year,day]);
   const values=cells.map(minute);
   assert.equal(values.length,6);
   assert.ok(values.every((v,k)=>!k||v>values[k-1]),city+date);
   const ref=[...values.slice(0,3),null,values[4],null];
   if(sample.has(date)){
    sample.get(date).forEach((value,j)=>{
     if(value===null)return;
     relay[j].forEach((_,t)=>relay[j][t]+=+(Math.abs(value-ref[j])<=t));
    });
    overlap++;
   }
   function predict(p){
    const events=calc({method:"tehran",timezone:"Asia/Tehran",date,latitude:p.latitude,longitude:p.longitude});
    return keys.map(k=>events[k].utcMinute-d.getTime()/60000+210);
   }
   const a=predict({latitude,longitude}),b=predict(point);
   forecasts.push([date,a,b]);
   scores.forEach(({key,solar:control,official},j)=>{
    const add=(arr,delta)=>arr.forEach((v,t)=>arr[t]+=+(Math.abs(delta)<=t));
    add(control,a[j]-solar[city][date][j]);
    if(!official)return;
    const x=a[j]-ref[j],y=b[j]-ref[j];
    add(official.station,x);add(official.catalog,y);
    official.worse+=+(Math.abs(x)>Math.abs(y));
    if(Math.max(Math.abs(x),Math.abs(y))>1)outliers.push([date,key,x,y]);
   });
  }
  console.log(city,year,overlap,scores.map(s=>s.official?.station.join("/")??"-"),scores.map(s=>s.solar[1]),outliers.slice(0,2));
  rows.push({city,id,latitude,longitude,year,source,sha256,overlap,relay,scores,outliers,forecast:hash(JSON.stringify(forecasts))});
 }
}
writeFileSync("site/calendar/review/iran94.json",JSON.stringify(rows,null,2)+"\n");
