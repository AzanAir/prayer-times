import {calculateDiyanetEstimate as calc} from '../dist/index.js';
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";

const json=p=>JSON.parse(read(p));
const local='../backend/.local/';
const catalog=json('../location-catalog/locations.json');
const links=read(local+'release29/location_catalog_source_v1.tsv','utf8').trim().split(/\r?\n/).map(x=>x.split('\t')).filter(row=>row[6]==='11620');
assert.equal(links.length,1);
assert.deepEqual(links[0].slice(7),['ASKERAN (XANKANDI)','ASKERAN (XANKANDI)']);
const {url,days}=json(local+'annual103/prior184.json').find(r=>r.id==='64C6Y');
assert.equal(url,'https://namazvakitleri.diyanet.gov.tr/en-US/11620/xankandi-prayer-times');
assert.equal(days.length,365);
const entry=catalog.find(r=>r.id==='64C6Y');
const baseline=[entry.latitude,entry.longitude];
const keys=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
const minutes=t=>parseInt(t)*60+Number(t.slice(-2));
const errors=([latitude,longitude])=>days.map(([date,...clocks],d)=>{
 assert.equal(date,new Date(Date.UTC(2027,0,1+d)).toISOString().slice(0,10));
 const v=calc({...entry,latitude,longitude,date,diyanetProfile:'world',polar:'seasonal',diyanetDawnTransition:'moving-sun-first'});
 return keys.map((k,i)=>Math.abs(minutes(v[k].time)-minutes(clocks[i])));
});
const original=errors(baseline),sum=a=>a.reduce((n,x)=>n+x);
const report={keys,candidates:{}};
const official=[39+49/60,46+45/60];
const candidates={official,askeranFort:[39.93349,46.83146],askeranOffice:[39.94015,46.83476]};
for(const ns of [-1,1])for(const ew of [-1,1])candidates['corner'+ns+','+ew]=[official[0]+ns/120,official[1]+ew/120];
for(const [id,p] of Object.entries(candidates)){
 const after=errors(p);
 const stats=[0,1,2,3].map(t=>{
  const count=keys.map(()=>0),gain=keys.map(()=>0),loss=keys.map(()=>0);
  after.forEach((v,d)=>v.forEach((e,i)=>{
   const was=original[d][i]<=t,is=e<=t;
   count[i]+=+is;gain[i]+=+(is&&!was);loss[i]+=+(was&&!is);
  }));
  return {count,gain,loss};
 });
 report.candidates[id]={p,stats};
 console.log(id,stats.map(r=>[sum(r.count),sum(r.gain),sum(r.loss)].join('/')).join(' '));
}
writeFileSync('site/calendar/review/askeran-seat.json',JSON.stringify(report,null,2)+'\n');
