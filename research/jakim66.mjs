// Historical Isha only. Score the actual catalog point separately from the study points.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateJakimZoneEvents} from "../dist/index.js";
const review="site/calendar/review/";
const archived=JSON.parse(readFileSync(review+"kelantan-years.json"));
const published=JSON.parse(readFileSync("research/malaysia-jupem.json"));
const points=JSON.parse(readFileSync("research/calculator-cities.json"));
const kota=points.find(p=>p.id==="PLL9H");
assert.deepEqual([kota.latitude,kota.longitude,kota.countryCode,kota.timezone],[6.04861,102.273206,"MY","Asia/Kuala_Lumpur"]);
const cases=[["KTN01","PLL9H",kota.latitude,kota.longitude],["KTN01","study",6.1254,102.2381],["KTN02","Jeli",5.7025,101.8432]];
const sha=rows=>createHash("sha256").update(JSON.stringify(rows)).digest("hex");
const empty=()=>[0,0,0,0];
const stats=()=>({before:empty(),after:empty(),gain:empty(),loss:empty(),worse:[]});
function score(r,date,a,b){
 const thresholds=[];
 for(let n=0;n<4;n++){
  const before=Math.abs(a)<=n,after=Math.abs(b)<=n;
  r.before[n]+=+before;r.after[n]+=+after;
  r.gain[n]+=+(!before&&after);r.loss[n]+=+(before&&!after);
  if(before&&!after)thresholds.push(n);
 }
 if(Math.abs(b)>Math.abs(a))r.worse.push({date,point:a,station:b,thresholds});
}
const results=[];
for(const [zone,id,latitude,longitude] of cases)for(const year of [2020,2021]){
 const [lat,lon]=published[zone].points[0].map(([d,m,s])=>d+m/60+s/3600);
 const pin=archived.find(r=>r.zone===zone&&r.year===year);
 const raw=readFileSync("test-data/private/0.5.0/additional/jakim/"+zone+"/"+year+".csv","utf8");
 const [header,...lines]=raw.trim().split(/\r?\n/);
 assert.equal(header,"date,fajr,sunrise,dhuhr,asr,maghrib,isha");
 const rows=lines.map((l,i)=>{
  const [date,...clocks]=l.split(",");
  assert.equal(date,new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10));
  assert.equal(clocks.length,6);
  return [date,...clocks.map(s=>{assert.match(s,/^(?:[01]\d|2[0-3]):[0-5]\d$/);return parseInt(s)*60+Number(s.slice(-2));})];
 });
 assert.equal(sha(rows),pin.sha256);
 assert.equal(rows.length,year===2020?366:365);
 const r={zone,id,year,latitude,longitude,days:rows.length,source:pin.sha256,standard:stats(),regional:stats(),exceptions:[],independent:pin.independent[5]};
 const predictions=rows.map(([date,...clocks])=>{
  const options={date,latitude,longitude,timezone:"Asia/Kuala_Lumpur",countryCode:"MY",method:"jakim"};
  const a=calculatePrayerEvents(options);
  const local=calculatePrayerEvents({...options,jakimRegion:"kelantan"});
  const b=calculateJakimZoneEvents({date,points:[{latitude:lat,longitude:lon}],jakimRegion:"kelantan"});
  const values=[a,local,b].map(v=>v.isha.utcMinute-Date.parse(date)/60000+480);
  const [base,regional,selected]=values.map(v=>v-clocks[5]);
  score(r.standard,date,base,selected);
  score(r.regional,date,regional,selected);
  if(Math.abs(selected)>1){
   const check=pin.misses.find(v=>v.key==="isha"&&v.date===date);
   assert.equal(selected,check.delta);
   r.exceptions.push({date,base,regional,selected,independent:check.independentDelta});
  }
  return [date,...values];
 });
 assert.deepEqual(r.standard.after,pin.events[5]);
 r.engine=sha(predictions);
 results.push(r);
}
writeFileSync(review+"jakim66.json",JSON.stringify(results,null,2)+"\n");
