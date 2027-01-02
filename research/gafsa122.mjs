import {readFileSync as bytes,writeFileSync,readdirSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createCatalogCalculator,calculatePrayerEvents} from "../dist/index.js";
import {gafsaInterior} from "../dist/gafsa-grid.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=f=>bytes("test-data/private/"+f,"utf8");
const dir="test-data/private/swarm/",folder=dir+"gafsa122/";
const digest=b=>createHash("sha256").update(b).digest("hex");
const study=JSON.parse(bytes("site/calendar/review/gafsa48.json"));
const groups={},daily=[];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
function check(group,date,clocks){
 (groups[group]??=[]).push([date,...clocks]);
 daily.push([date,clocks.map(minute)]);
}
for(const line of read("0.5.0/tunisia/INM%20Gafsa.csv").trim().split(/\r?\n/).slice(1)){
 const [date,...clocks]=line.split(",");assert.equal(clocks.pop(),"0");assert.equal(clocks.length,6);
 check("original",date,clocks);
}
const prior="swarm/gafsa48/prior/";
function paired(group,date,r,s){
 for(const obj of [r,s])assert.deepEqual([obj.date,obj.gouvernorat.id,obj.delegation.id,obj.active,+obj.lat,+obj.lng],[date+" 00:00",365,638,true,34.421,8.787]);
 check(group,date,[r.sobh,s.lever,r.dhohr,r.aser,r.magreb,r.isha]);
}
for(const file of readdirSync("test-data/private/"+prior).sort().filter(f=>f.endsWith("-prayer.json"))){
 const date=file.slice(4,14);
 paired("prior",date,JSON.parse(read(prior+file)).data,JSON.parse(read(prior+file.replace("prayer","solar"))).data);
}
for(const [group,days] of Object.entries({seasonal:["03-20","06-21","09-23","12-21"],monthly:Array.from({length:12},(_,i)=>String(i+1).padStart(2,"0")+"-15")})){
 for(const day of days){
  const date="2027-"+day;
  const {data:r}=JSON.parse(read("swarm/"+(group==="monthly"?"gafsa48/":"atlas46/638-")+date+".json"));
  paired(group,date,r,JSON.parse(read("swarm/gafsa48/solar-"+date+".json")).data);
 }
}
for(const [key,rows] of Object.entries(groups))assert.equal(digest(rows.map(r=>JSON.stringify(r)).join("")),study.studies[key].digest);
const data=[];
const [dates,early,late]=JSON.parse(bytes(dir+"inm89/march.json")).gaf25;
const d=(y,m,day)=>new Date(Date.UTC(y,m-1,+day)).toISOString().slice(0,10);
dates.forEach(([n,,day,m],i)=>data.push([d(2025,m,day),+early[i][1]*60+ +early[i][2],+late[i][1]*60+ +late[i][2]]));
for(const [h,m,,a,b,,month,day] of JSON.parse(bytes(dir+"inm89/tables.json")).gafsa)
 data.push([d(2026,month,day),a*60+ +b,h*60+ +m]);
assert.equal(data.length,60);
const cells=gafsaInterior.flatMap(([y,a,b])=>Array.from({length:b-a+1},(_,i)=>({latitude:(y+.5)/4000,longitude:(a+i+.5)/4000})));
const opts={method:"tunisia",catalogProfile:"local"};
const byPoint=createCatalogCalculator([]);
const station={countryCode:"TN",timezone:"Africa/Tunis",latitude:34.421,longitude:8.787};
const heights=JSON.parse(bytes(folder+"interior.json")).results;
assert.equal(heights.length,86);
heights.forEach(({location,dataset},i)=>{
 assert.equal(dataset,"srtm30m");
 const p=cells[10*i];
 assert.ok(Math.hypot(p.latitude-location.lat,p.longitude-location.lng)<1e-8);
});
const terrain=heights.map(h=>h.elevation);
const results=[];
for(const [sample,locations] of [["INM",[station]],["grid",cells]]){
 const events=[...keys,"reminder","iftar"].map(key=>({key,total:0,base:[0,0,0,0],local:[0,0,0,0],worse:0,max:0}));
 const h=createHash("sha256");
 for(const p of locations){
  const point={...station,...p};
  function compare(date,targets,fields,first){
   const b=byPoint(point,{...opts,date});
   const a=calculatePrayerEvents({...point,date,method:"tunisia"});
   for(const [j,key] of fields.entries()){
    const x=Math.abs(minute(a[key].time)-targets[j]),y=Math.abs(minute(b[key].time)-targets[j]);
    const g=events[first+j];g.total++;g.worse+=+(y>x);
    g.max=Math.max(g.max,y);
    for(let n=0;n<4;n++){g.base[n]+=+(x<=n);g.local[n]+=+(y<=n)}
    h.update(b[key].time);
   }
  }
  for(const [date,clocks] of daily)compare(date,clocks,keys,0);
  for(const [date,m,e] of data)compare(date,[m,e],["imsak","maghrib"],6);
 }
 console.log(sample,events.map(e=>[e.key,e.total,e.local[1],e.max,e.worse]));
 results.push({sample,locations:locations.length,events,digest:h.digest("hex")});
}
const {properties:p}=JSON.parse(bytes(folder+"oued.json"));
const report={code:p.adm4_pcode,source:p.url,sha256:p.sha256,terrain:{source:bytes(folder+"interior-url","utf8"),sha256:digest(bytes(folder+"interior.json")),n:terrain.length,min:Math.min(...terrain),max:Math.max(...terrain)},results};
writeFileSync("site/calendar/review/gafsa122.json",JSON.stringify(report,null,2)+"\n");
