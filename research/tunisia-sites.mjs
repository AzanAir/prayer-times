// Run tunis-inm.mjs first. Its capital rows are already deduplicated.
import {readFileSync as read,writeFileSync} from "node:fs";
import {join} from "node:path";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const [folder,out]=process.argv.slice(2);
const points=JSON.parse(read(new URL("../../location-catalog/locations.json",import.meta.url))).filter(p=>p.countryCode==="TN");
assert.equal(points.length,8);
const input=read(join(out,"tunisia.csv"),"utf8").trim().split("\n").filter(l=>l.includes(",INM Tunis,"));
assert.equal(input.length,40);
const rows=input.map(l=>l.split(","));
const minute=t=>{
 assert.match(t,/^([01]\d|2[0-3]):[0-5]\d$/);
 return parseInt(t)*60+Number(t.slice(-2));
};
const sites=[[359,632,"ARCJT","Sfax"],[357,630,"6B3BY","Kairouan"],[361,634,"JL2RS","Bizerte"],
 [348,621,"SFSRD","Sousse"],[347,620,"FYJMA","Gabès"],[365,638,"26TG9","Gafsa"],[358,531,"CTJCJ","Raoued"]];
const ids={"INM Tunis":"7AA3E"};
const margins={};
for(const [gov,id,key,name] of sites){
 const point=points.find(p=>p.id===key);
 ids["INM "+name]=key;
 margins[key]=[];
 for(const day of ["03-20","06-21","09-23","12-21"]){
  const date="2026-"+day;
  const [p,s]=["prayer","solar"].map(type=>{
   const {data:r}=JSON.parse(read(join(folder,id+"-"+date+"-"+type+".json")));
   assert.deepEqual([r.gouvernorat.id,r.delegation.id,r.delegation.intituleAr,r.date,r.active],
    [gov,id,point.city.split(" ")[0],date+" 00:00",true]);
   assert.ok(Math.hypot(+r.lat-point.latitude,+r.lng-point.longitude)<0.1);
   return r;
  });
  assert.deepEqual([+p.lat,+p.lng],[+s.lat,+s.lng]);
  const times=[p.sobh,s.lever,p.dhohr,p.aser,p.magreb,p.isha];
  const m=times.map(minute);
  assert.ok(m.every((v,i)=>!i||v>m[i-1]));
  margins[key].push([m[2]-minute(s.pm),m[4]-minute(s.coucher)]);
  rows.push([date,...times,"INM "+name,+p.lat,+p.lng,"Africa/Tunis"]);
 }
}
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0]);
const output={days:rows.length,ids,margins};
for(const mode of ["official","catalog"]){
 const report=output[mode]={base:empty(),current:empty(),lost:0,exactLost:0,outside:[]};
 for(const [date,...fields] of rows){
  const [name,lat,lon,timezone]=fields.slice(6);
  const point=points.find(p=>p.id===ids[name]);
  const opts={method:"tunisia",date,timezone,...(mode==="catalog"?point:{latitude:+lat,longitude:+lon})};
  const a=calc({...opts,regionalProfile:"tunisia-solar"}),b=calc(opts);
  assert.deepEqual(b,calc({...opts,regionalProfile:"tunis"}));
  keys.forEach((k,i)=>{
   if(fields[i]==="-")return;
   const delta=e=>minute(e[k].time)-minute(fields[i]);
   const d=delta(a),v=delta(b);
   for(const [hist,n] of [[report.base,d],[report.current,v]]){
    hist[i][0]++;hist[i][1]+=+(n===0);hist[i][2]+=+(Math.abs(n)<=1);
   }
   report.lost+=+(Math.abs(d)<=1&&Math.abs(v)>1);
   report.exactLost+=+(d===0&&v!==0);
   if(Math.abs(v)>1)report.outside.push([point.id,date,k,v]);
  });
 }
 console.log(mode,report);
}
const data=rows.map(r=>r.join(",")).join("\n")+"\n";
output.digest=createHash("sha256").update(data).digest("hex");
assert.equal(output.digest,"bf2dc90e8ec0e06be07fbf0a8458fb2442a3443d7eb34c9e8d15aa973e298514");
writeFileSync(join(out,"tunisia.csv"),data);
writeFileSync(new URL("../site/calendar/review/tunisia-sites.json",import.meta.url),JSON.stringify(output)+"\n");
