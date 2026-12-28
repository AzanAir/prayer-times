import {calculateDiyanetEstimate as calc} from '../dist/index.js';
import {inverse} from './reference-distance.mjs';
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";

const json=p=>JSON.parse(read(p));
const local='../backend/.local/';
const catalog=json('../location-catalog/locations.json');
const {url,days}=json(local+'annual103/prior184.json').find(r=>r.id==='SXHWY');
assert.equal(url,'https://namazvakitleri.diyanet.gov.tr/en-US/12533/pingxiang-jiangxi-prayer-times');
assert.equal(days.length,365);
const entry=catalog.find(r=>r.id==='SXHWY');
const baseline=[entry.latitude,entry.longitude];
const html=read(local+'location-review/12533-page.html','utf8');
assert.ok(html.includes('<link rel="canonical" href="'+url+'"'));
const webAngle=Number(html.match(/Qibla Angle<\/div>\s*<div class="tpt-time">(\d+)/)[1]);
assert.equal(webAngle,286);
const keys=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
const minutes=t=>parseInt(t)*60+Number(t.slice(-2));
const errors=([latitude,longitude])=>days.map(([date,...clocks],d)=>{
 assert.equal(date,new Date(Date.UTC(2027,0,1+d)).toISOString().slice(0,10));
 const v=calc({...entry,latitude,longitude,date,diyanetProfile:'world',polar:'seasonal',diyanetDawnTransition:'moving-sun-first'});
 return keys.map((k,i)=>Math.abs(minutes(v[k].time)-minutes(clocks[i])));
});
const original=errors(baseline),sum=a=>a.reduce((n,x)=>n+x);
const report={keys,webAngle,candidates:{}};
const older=[27.63333,113.85];
const latMinute=Math.round((older[0]%1)*60);
const hypothetical=[older[0],Math.floor(older[1])+latMinute/100];
for(const [id,p] of Object.entries({cma:[2763/100,11386/100],eia:older,hypothetical})){
 const after=errors(p);
 const stats=[0,1,2,3].map(t=>{
  const count=keys.map(()=>0),gain=keys.map(()=>0),loss=keys.map(()=>0);
  after.forEach((v,d)=>v.forEach((e,i)=>{
   const was=original[d][i]<=t,is=e<=t;
   count[i]+=+is;gain[i]+=+(is&&!was);loss[i]+=+(was&&!is);
  }));
  return {count,gain,loss};
 });
 const {km,angle}=inverse(p);
 const separation=inverse(p,baseline).km;
 report.candidates[id]={p,km,angle,separation,stats};
 console.log(id,p,km.toFixed(2),angle.toFixed(4),separation.toFixed(3),stats.map(r=>[sum(r.count),sum(r.gain),sum(r.loss)]));
}
writeFileSync('site/calendar/review/pingxiang-station.json',JSON.stringify(report,null,2)+'\n');
