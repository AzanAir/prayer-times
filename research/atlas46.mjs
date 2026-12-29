// Fixed-coordinate, no-history horizon sensitivity. No event uses another day's clock.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync as read, writeFileSync} from "node:fs";
import {calculatePrayerEvents as calc} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const review="site/calendar/review/";
const heights=new Map(JSON.parse(read(review+"ma45.json")).sites.map(r=>[r.name,r.height]));
heights.set("سطات",376).set("الرباط",65).set("خريبكة",770.9);
const tn={"INM Gafsa":314,"INM Bizerte":3,"INM Kairouan":68};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(-2));
const empty=()=>[0,0,0,0];
const audit={};
const raster=JSON.parse(read("test-data/private/swarm/atlas46/srtm-all.json"));
assert.equal(raster.status,"OK");
assert.equal(raster.results.length,15);
function check(sample,point,date,clocks,method){
 const ma=method==="morocco";
 const height=sample==="moroccoSrtm"?point.height:ma?heights.get(point.city.split(" ·")[0]):tn[point.id];
 const group=audit[sample]??={total:{},sites:{}};
 const site=group.sites[point.id]??={height:height??null,days:0,events:{}};
 site.days++;
 const opts={...point,date,method};
 const base=calc(opts);
 const dip=Math.acos(6371000/(6371000+(height??0)))*180/Math.PI;
 const sun=new SolarTime(new Date(date),point);
 for(const key of ma?["sunrise"]:["fajr","maghrib","isha"]){
  const clock=clocks[keys.indexOf(key)];
  if(!clock)continue;
  assert.match(clock,/^[0-2]\d:[0-5]\d$/);
  const a=minute(base[key].time);
  const b=height===undefined?a:ma?minute(calc({...opts,moroccoHorizon:{east:dip,west:0}}).sunrise.time)
   :60+Math.round(60*sun.hourAngle(-(key==="maghrib"?50/60:18)-dip,key!=="fajr"))+(key==="maghrib"?2:0);
  // Only test an earlier sunrise. For small shifts keep the default.
  const guarded=Math.abs(b-a)>1&&(!ma||b<a)?b:a;
  const target=minute(clock);
  for(const rows of [group.total,site.events]){
   const row=rows[key]??={n:0,measured:0,base:empty(),models:{}};
   row.n++;
   if(height!==undefined)row.measured++;
   for(let k=0;k<=3;k++)row.base[k]+=+(Math.abs(a-target)<=k);
   for(const [name,value] of Object.entries({dip:b,...(ma?{earlier:Math.min(a,b)}:{}),guarded,large:Math.abs(guarded-a)>2?guarded:a})){
    const r=row.models[name]??={hits:empty(),loss:empty(),gain:empty()};
    for(let k=0;k<=3;k++){
     const hit=Math.abs(value-target)<=k,before=Math.abs(a-target)<=k;
     r.hits[k]+=+hit;r.loss[k]+=+(before&&!hit);r.gain[k]+=+(!before&&hit);
    }
   }
  }
 }
}
for(const method of ["morocco","tunisia"]){
 const folder="test-data/private/0.5.0/"+method+"/";
 const manifest=JSON.parse(read(folder+"manifest.json"));
 const seen=new Set();
 for(const {point,file,sha256,days} of manifest.entries){
  if(method==="morocco"){
   const match=raster.results.filter(r=>r.location.lat===point.latitude&&r.location.lng===point.longitude);
   assert.equal(match.length,1);
   assert.equal(match[0].dataset,"srtm30m");
   assert.ok(Number.isFinite(match[0].elevation));
   point.height=match[0].elevation;
  }
  const raw=read(folder+file);
  assert.equal(hash(raw),sha256);
  const lines=raw.toString().trim().split(/\r?\n/).slice(1);
  assert.equal(lines.length,days);
  for(const line of lines){
   const [date,...clocks]=line.split(",");
   assert.equal(clocks.pop(),"0");
   assert.equal(clocks.length,6);
   assert.ok(!seen.has(point.id+date));
   seen.add(point.id+date);
   check(method,point,date,clocks,method);
   if(method==="morocco")check("moroccoSrtm",point,date,clocks,method);
  }
 }
}
const source=createHash("sha256");
for(const [gov,id,city,lat,lng] of [[357,630,"Kairouan",35.677,10.097],[365,638,"Gafsa",34.421,8.787],[361,634,"Bizerte",37.276,9.873]]){
 for(const day of ["03-20","06-21","09-23","12-21"]){
  const date="2027-"+day;
  const file=id===630&&day==="06-21"?"k"+date:id+"-"+date;
  const {data:r}=JSON.parse(read("test-data/private/swarm/atlas46/"+file+".json"));
  assert.deepEqual([r.date,r.gouvernorat.id,r.delegation.id,r.active,+r.lat,+r.lng],[date+" 00:00",gov,id,true,lat,lng]);
  const clocks=[r.sobh,null,r.dhohr,r.aser,r.magreb,r.isha];
  source.update(JSON.stringify([id,date,...clocks]));
  check("tunisia2027",{latitude:lat,longitude:lng,timezone:"Africa/Tunis",id:"INM "+city},date,clocks,"tunisia");
 }
}
audit.tunisia2027.digest=source.digest("hex");
writeFileSync(review+"atlas46.json",JSON.stringify(audit,null,2)+"\n");
