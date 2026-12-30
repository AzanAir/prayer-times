// Run from the repository root after mwl51.py, germany51.mjs and finland51.mjs.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {yearModel} from "./mwl51-model.mjs";
const folder="test-data/private/swarm/",review="site/calendar/review/";
const json=p=>JSON.parse(readFileSync(p));
function checked(file,digest){
 const raw=readFileSync(folder+file);
 assert.equal(createHash("sha256").update(raw).digest("hex"),digest);
 return JSON.parse(raw);
}
const catalogue=json("../location-catalog/locations.json");
const de=json(review+"germany51.json"),fi=json(review+"finland51.json");
const heights=checked("mwl51/heights.json","c0032fdc81d2f9cc79303ee56730d162f984c097b623f284ef92cd48341d5a9d").results;
const fiHeight=checked("mwl51/fi-height.json","bdef2422a91c1156cde87e9acc42d1e1fb15ab4cae70d3b1fff2f883d61a3f75").elevation;
const sources={
 GB:checked("mwl51/uk.json","de944e9d11ddea0ffb90714fe16bf1dc5baf74a86b64fdbb656a83bb659936f1"),
 DE:checked("germany51/rows.json",de.digest),
 FI:checked("finland51/rows.json","89c4cb19020e83a6f7bc18606475fa08b3b4eecb135b452c099a12bbbe5a5a97")
};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>[0,0,0,0];
const stats=()=>keys.map(()=>({n:0,base:empty(),trial:empty(),lost:empty(),gain:empty()}));
const gap=(v,t)=>Math.abs((Math.round(v)-t+2160)%1440-720);
function add(r,base,trial,t){
 r.n++;
 const a=gap(base,t),b=gap(trial,t);
 for(let k=0;k<=3;k++){
  r.base[k]+=+(a<=k);r.trial[k]+=+(b<=k);
  r.lost[k]+=+(a<=k&&b>k);r.gain[k]+=+(a>k&&b<=k);
 }
}
const report={keys,year:2010,ukPdf:"https://astronomycenter.net/UK.pdf",ukMissing:{page:164,city:"Bristol",month:8,days:31},regions:{}};
const readClock=s=>/^([*#]*)([01]\d|2[0-3]):[0-5]\d$/.test(s)?Number(s.slice(-5,-3))*60+Number(s.slice(-2)):null;
for(const [country,groups] of Object.entries(sources)){
 const region=report.regions[country]={days:0,total:stats(),cities:[],unmarkedIsha:{n:0,base:empty(),trial:empty(),lost:empty(),gain:empty()}};
 for(const [i,[name,rows]] of Object.entries(groups).entries()){
  const id=country==="DE"?de.cities[i].id:country==="FI"?Object.keys(fi.cities)[i]:
   catalogue.find(p=>p.countryCode==="GB"&&p.city.split(" ·")[0]===(name==="Hull"?"Kingston upon Hull":name)).id;
  const {latitude,longitude,timezone}=catalogue.find(r=>r.id===id);
  const height=country==="DE"?de.cities[i].elevation:country==="FI"?fiHeight[i]:heights[i].elevation;
  if(country==="GB")assert.deepEqual(heights[i].location,{lat:latitude,lng:longitude});
  if(country==="DE")assert.equal(de.cities[i].name,name);
  if(country==="FI")assert.equal(fi.cities[id].city,name);
  const p={latitude,longitude,timezone};
  const {list,ratio}=yearModel(p,2010,height);
  const city={id,name,...p,height,ratio,days:rows.length,events:stats()};
  const digest=createHash("sha256");
  const dates=new Set();
  for(const entry of rows){
   const date=entry[0],ms=Date.parse(date);
   assert.ok(!dates.has(date));dates.add(date);
   const index=(ms-Date.UTC(2010,0,1))/86400000;
   const summer=date>="2010-03-28"&&date<"2010-10-31";
   if(country!=="GB")assert.equal(summer,entry[1]);
   const offset=({GB:0,DE:60,FI:120})[country]+(summer?60:0);
   const raw=country==="DE"?entry[2]:entry.slice(2);
   const clocks=country==="GB"?entry[1]:raw.map(readClock);
   const flag=country==="GB"?entry[2][5]:raw[5];
   const base=calculatePrayerEvents({...p,date,method:"mwl"});
   const calculated=list[index].map(v=>Math.round(v)+offset);
   // Published-format diagnostics only. A 00:xx Isha column is not
   // automatically an event on the same solar night.
   if(clocks[5]!==null&&clocks[5]<720)city.afterMidnight=(city.afterMidnight??0)+1;
   digest.update([date,...calculated].join(",")+"\n");
   for(const [j,key] of keys.entries()){
    if(clocks[j]===null){
     assert.ok((country==="DE"&&key==="isha")||(country==="FI"&&key==="maghrib"));continue;
    }
    const original=readClock(base[key].time);
    assert.notEqual(original,null);
    for(const row of [city.events[j],region.total[j]])add(row,original,calculated[j],clocks[j]);
    if(j===5&&!flag.includes("#")){
     const day=clocks[j]<720?ms-86400000:ms;
     const sun=new SolarTime(new Date(day),p);
     add(region.unmarkedIsha,60*sun.hourAngle(-17,true)+offset,60*sun.hourAngle(-18,true)+offset,clocks[j]);
    }
   }
  }
  city.digest=digest.digest("hex");
  region.cities.push(city);region.days+=city.days;
 }
 console.log(country,region.days,region.total.map(r=>[r.n,r.base[3],r.trial[3],r.lost[0],r.lost[3]]),region.unmarkedIsha);
}
writeFileSync(review+"mwl51.json",JSON.stringify(report,null,2)+"\n");
