import {readFileSync as read,writeFileSync as write} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,createCatalogCalculator,suggestJakimIshaZone as zone} from "../dist/index.js";
import {interiors} from "../dist/kelantan-grid.js";
const root="test-data/private/0.5.0/";
const load=file=>JSON.parse(read(root+file));
const hash=b=>createHash("sha256").update(b).digest("hex");
const meta=read(root+"jakim/manifest.json");
assert.equal(hash(meta),load("manifest.json").methods.jakim.sha256);
const entries=JSON.parse(meta).entries,additional=load("additional/manifest.json");
const catalog=JSON.parse(read("../location-catalog/locations.json"));
assert.equal(catalog.length,8490);
const run=createCatalogCalculator(catalog);
const minutes=t=>parseInt(t)*60+Number(t.slice(-2));
const rows=[],keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>[0,0,0,0];
const records=new Map();
for(let year=2022;year<=2027;year++)for(const {point,file,sha256} of entries){
 if(year!==2026&&!["KTN01","KTN02"].includes(point.id))continue;
 const path=year===2026?"jakim/"+file:"additional/jakim/"+point.id+"/"+year+".csv";
 const bytes=read(root+path);
 assert.equal(hash(bytes),year===2026?sha256:additional.find(v=>"additional/"+v.file===path).sha256);
 const [header,...lines]=bytes.toString().trim().split(/\r?\n/);
 assert.equal(header.split(",").slice(1,7).join(","),keys.join(","));
 assert.equal(lines.length,year===2024?366:365);
 const {latitude,longitude,timezone}=point;
 const p={latitude,longitude,timezone,countryCode:"MY"};
 const row={year,zone:point.id,latitude,longitude,timezone,days:lines.length,sha256:hash(bytes),auto:0,worse:0,manualLoss:0,events:keys.map(key=>({key,point:counts(),local:counts()}))};
 const digest=createHash("sha256");
 for(const [i,line] of lines.entries()){
  const [date,...values]=line.split(",");
  assert.equal(values[6]??"0","0");
  assert.equal(Date.parse(date),Date.UTC(year,0,1+i));
  const opt={date,method:"jakim"},base=run(p,opt),local=run(p,{...opt,catalogProfile:"local"});
  const code=zone({...p,...opt});
  assert.deepEqual(run(p,{...opt,catalogProfile:"standard"}),base);
  assert.deepEqual({...base,isha:local.isha},local);
  if(code){
   assert.equal(code,point.id);row.auto++;
   assert.deepEqual(local,calc({...opt,...p,jakimIshaZone:code}));
   const manual=run(p,{...opt,catalogProfile:"local",jakimRegion:"kelantan"});
   assert.deepEqual(manual,calc({...p,...opt,jakimRegion:"kelantan"}));
   if(manual.isha.time===values[5]&&local.isha.time!==values[5])row.manualLoss++;
   records.set(code+date,{date,target:minutes(values[5]),station:minutes(local.isha.time),zone:code});
  }else assert.deepEqual(base,local);
  for(const [j,key] of keys.entries()){
   const x=Math.abs(minutes(base[key].time)-minutes(values[j])),y=Math.abs(minutes(local[key].time)-minutes(values[j]));
   row.worse+=+(y>x);
   for(let t=0;t<=3;t++){row.events[j].point[t]+=+(x<=t);row.events[j].local[t]+=+(y<=t)}
  }
  digest.update(JSON.stringify(local));
 }
 row.digest=digest.digest("hex");
 assert.equal(row.worse,0);
 rows.push(row);
}
assert.equal(records.size,4382);
const grid=[];
for(const n of [1,2]){
 const code="KTN0"+n;
 const stats={zone:code,cells:0,centres:0,edges:0,minPoint:Infinity,worse:0};
 const pending=[...records.values()].filter(r=>r.zone===code&&r.station!==r.target);
 for(const [y,left,right,z] of interiors){
  if(n!==z)continue;
  const point=(x,d)=>({latitude:(y+d)/400,longitude:x/400,timezone:"Asia/Kuala_Lumpur",countryCode:"MY"});
  for(let x=left;x<=right;x++){
   const p=point(x+.5,.5);
   stats.cells++;
   for(const date of ["2022-01-01","2024-02-29","2026-06-21","2027-12-31"]){
    const o={date,method:"jakim"},r=records.get(code+date);
    const a=run(p,o),b=run(p,{...o,catalogProfile:"local"});
    assert.equal(minutes(b.isha.time),r.station);
    assert.deepEqual({...a,isha:b.isha},b);
    stats.centres++;
    stats.worse+=+(Math.abs(minutes(a.isha.time)-r.target)<Math.abs(r.station-r.target));
   }
  }
  for(const delta of [.00001,.99999])for(const r of pending){
   const p=point(right+.99999,delta);
   const o={method:"jakim",date:r.date};
   assert.equal(zone({...p,...o}),code);
   const diff=minutes(run(p,o).isha.time)-r.target;
   stats.edges++;stats.minPoint=Math.min(stats.minPoint,diff);
   stats.worse+=+(Math.abs(diff)<Math.abs(r.station-r.target));
  }
 }
 console.log(stats);
 assert.equal(stats.worse,0);grid.push(stats);
}
const ids=[];
for(const p of catalog){
 const opt={date:"2026-06-21",method:"jakim"};
 const a=run(p,opt),b=run(p,{...opt,catalogProfile:"local"});
 if(a.isha.utcMinute!==b.isha.utcMinute)ids.push(p.id);
 assert.deepEqual({...a,isha:b.isha},b);
}
assert.deepEqual(ids,["PLL9H"]);
write("site/calendar/review/kelantan109.json",JSON.stringify({rows,grid,ids},null,2)+"\n");
