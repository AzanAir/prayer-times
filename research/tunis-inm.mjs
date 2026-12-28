// Assemble private monthly controls from the two public INM forms. Retain the
// separate Ramadan iftar series, counting the two overlapping dates once.
import {readFileSync as read,writeFileSync} from "node:fs";
import {join} from "node:path";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
import points from "./study-points.json" with {type:"json"};
const [folder,ramadan]=process.argv.slice(2);
const minute=t=>{
 assert.match(t,/^([01]\d|2[0-3]):[0-5]\d$/);
 return parseInt(t)*60+Number(t.slice(-2));
};
const rows=new Map(),deltas=[];
for(const [i,l] of read(ramadan,"utf8").trim().split(/\r?\n/).entries()){
 const [date,...times]=l.split(",");
 assert.equal(date,new Date(Date.UTC(2026,1,19+i)).toISOString().slice(0,10));
 assert.deepEqual(times,["-","-","-","-",times[4],"-"]);
 minute(times[4]);
 rows.set(date,times);
}
assert.equal(rows.size,30);
const overlap=[];
for(let month=1;month<=12;month++){
 const date="2026-"+String(month).padStart(2,"0")+"-19";
 function load(prefix){
  const {data:r}=JSON.parse(read(join(folder,prefix+"-"+date+".json")));
  assert.equal(r.gouvernorat.id,342);
  assert.equal(r.delegation.id,615);
  assert.equal(r.delegation.intituleAr,"مدينة تونس");
  assert.equal(r.date,date+" 00:00");
  assert.equal(r.active,true);
  assert.equal(+r.lat,36.8);
  assert.equal(+r.lng,10.183);
  return r;
 }
 const p=load("tun"),s=load("sun");
 const times=[p.sobh,s.lever,p.dhohr,p.aser,p.magreb,p.isha];
 const m=times.map(minute);
 assert.ok(m.every((v,i)=>!i||v>m[i-1]));
 deltas.push([m[2]-minute(s.pm),m[4]-minute(s.coucher)]);
 if(rows.has(date)){
  overlap.push(date);
  assert.equal(rows.get(date)[4],p.magreb);
 }
 rows.set(date,times);
}
assert.deepEqual(overlap,["2026-02-19","2026-03-19"]);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0]);
const output={days:rows.size,overlap,deltas,base:empty(),tunis:empty(),catalog:empty(),catalogTrial:empty(),lost:0,exactLost:0};
const csv=[];
for(const [date,values] of [...rows].sort(([a],[b])=>a.localeCompare(b))){
 csv.push([date,...values,"INM Tunis",36.8,10.183,"Africa/Tunis"].join(","));
 for(const [id,point] of [["base",{latitude:36.8,longitude:10.183}],["catalog",points.tunisia]]){
  const o={method:"tunisia",date,latitude:point.latitude,longitude:point.longitude,timezone:"Africa/Tunis"};
  const a=calculatePrayerEvents({...o,regionalProfile:'tunisia-solar'}),b=calculatePrayerEvents({...o,regionalProfile:"tunis"});
  values.forEach((v,i)=>{
   if(v==="-")return;
   const d=minute(a[keys[i]].time)-minute(v),trial=minute(b[keys[i]].time)-minute(v);
   for(const [key,r] of [[id,d],[id==="base"?"tunis":"catalogTrial",trial]]){
    const t=output[key][i];t[0]++;t[1]+=+(r===0);t[2]+=+(Math.abs(r)<=1);
   }
   if(id==="base"){
    output.lost+=+(Math.abs(d)<=1&&Math.abs(trial)>1);
    output.exactLost+=+(d===0&&trial!==0);
   }
  });
 }
}
const data=csv.join("\n")+"\n";
output.digest=createHash("sha256").update(data).digest("hex");
assert.equal(output.digest,"5f1b23c42ef79099ce004218cd363420d6b900fd62251056f55e853417e16fca");
assert.ok(deltas.every(([d,m])=>d===7&&m===2));
writeFileSync(join(folder,"tunisia.csv"),data);
writeFileSync(new URL("../site/calendar/review/tunis-inm.json",import.meta.url),JSON.stringify(output)+"\n");
