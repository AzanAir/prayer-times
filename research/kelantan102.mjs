import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents as calc,suggestJakimIshaZone as suggest} from "../dist/index.js";
import first from "../site/calendar/review/kelantan97.json" with {type:"json"};
import second from "../site/calendar/review/kelantan98.json" with {type:"json"};
const hash=b=>createHash("sha256").update(b).digest("hex");
const root="test-data/private/";
const sources=["97/places","98/extra","98/kb","98/kb2"].map(n=>read(root+"swarm/kelantan"+n+".json"));
assert.deepEqual(sources.map(hash),[first.digest,...second.digests]);
const points=sources.flatMap(b=>JSON.parse(b)).map(({d,v:[a,b,c,x,y,z]})=>({
 district:d, latitude:a+b/60+c/3600,longitude:x+y/60+z/3600,
 method:"jakim",countryCode:"MY",timezone:"Asia/Kuala_Lumpur"
}));
assert.equal(points.length,504);
const zones={"Kota Bharu":"KTN01","Jeli":"KTN02"};
const csv=root+"0.5.0/additional/";
const manifest=JSON.parse(read(csv+"manifest.json"));
const minutes=s=>parseInt(s)*60+Number(s.slice(-2));
const empty=()=>[0,0,0,0];
const rows=[];
for(const [district,zone] of Object.entries(zones))for(let year=2022;year<=2027;year++){
 const file="jakim/"+zone+"/"+year+".csv",raw=read(csv+file);
 const meta=manifest.find(e=>e.file===file);
 assert.equal(hash(raw),meta.sha256);
 const [header,...lines]=raw.toString().trim().split(/\r?\n/);
 assert.equal(header.split(",")[6],"isha");
 assert.equal(lines.length,year===2024?366:365);
 const sites=points.filter(o=>{
  const code=suggest({...o,date:year+"-01-01"});
  if(code)assert.equal(zones[o.district],code);
  return code===zone;
 });
 const days=lines.map((l,i)=>{
  const [date,,,,,,isha,shift="0"]=l.split(",");
  assert.equal(shift,"0");assert.equal(Date.parse(date),Date.UTC(year,0,1+i));
  const station=calc({...sites[0],date,jakimIshaZone:zone}).isha;
  assert.equal(station.dayOffset,0);
  return {date,target:minutes(isha),station:minutes(station.time)};
 });
 const r={zone,year,sha256:meta.sha256,days:days.length,sites:sites.length,
  point:empty(),region:empty(),confirmed:empty(),lost:empty(),worse:0,stationDays:empty(),
  pass:{point:empty(),region:empty(),confirmed:empty()}};
 for(const {station,target} of days)for(let t=0;t<=3;t++)r.stationDays[t]+=+(Math.abs(station-target)<=t);
 for(const {district,...o} of sites){
  const local={point:empty(),region:empty(),confirmed:empty()};
  for(const {date,target,station} of days){
   const input={...o,date};
   assert.equal(suggest(input),zone);
   const p=calc(input),k=calc({...input,jakimRegion:"kelantan"});
   const a=Math.abs(minutes(p.isha.time)-target),b=Math.abs(minutes(k.isha.time)-target),c=Math.abs(station-target);
   // The station depends on date and zone alone. Exercise the public route on each site's month boundaries.
   if(date.endsWith("-01")){
    const selected=calc({...input,jakimIshaZone:zone});
    assert.deepEqual({...p,isha:selected.isha},selected);
    assert.equal(minutes(selected.isha.time),station);
   }
   r.worse+=+(c>a);
   for(let t=0;t<=3;t++){
    local.point[t]+=+(a<=t);local.region[t]+=+(b<=t);local.confirmed[t]+=+(c<=t);
    r.lost[t]+=+(a<=t&&c>t);
   }
  }
  for(const model of Object.keys(local))for(let t=0;t<=3;t++){
   r[model][t]+=local[model][t];r.pass[model][t]+=+(local[model][t]*100>=99*days.length);
  }
 }
 console.log(zone,year,r.sites,r.pass.point[3],r.pass.region[3],r.pass.confirmed[3],r.lost,r.worse);
 rows.push(r);
}
writeFileSync("site/calendar/review/kelantan102.json",JSON.stringify({rows},null,2)+"\n");
