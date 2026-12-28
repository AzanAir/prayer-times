import {calculateDiyanetEstimate as calc} from '../dist/index.js';
import {inverse} from './reference-distance.mjs';
import {missingModelDawn} from '../dist/turkey.js';
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const json=p=>JSON.parse(read(p));
const local='../backend/.local/';
const catalog=json('../location-catalog/locations.json');
const archived=json(local+'annual103/prior184.json'),legacy=json(local+'locations-29.json');
const keys=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
const minutes=t=>parseInt(t)*60+Number(t.slice(-2));
const pos=p=>[p.latitude,p.longitude];
const out={keys,models:{}};
const sum=arr=>arr.reduce((a,b)=>a+b,0);
const id='U3YA6',entry=catalog.find(r=>r.id===id);
const {url,days}=archived.find(r=>r.id===id);
assert.equal(url,'https://namazvakitleri.diyanet.gov.tr/en-US/10200/hamm-marl-prayer-times');
const html=read(local+'location-review/10200-page.html','utf8');
assert.ok(html.includes('<link rel="canonical" href="'+url+'"'));
assert.ok(html.includes('<option value="10200" data-url="/en-US/10200/prayer-time-for-hamm-marl">HAMM (MARL)</option>'));
const byDate=new Map();
for(const [,body] of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)){
 const fields=Array.from(body.matchAll(/<td>([^<]*)<\/td>/g),r=>r[1]);
 if(!/^\d\d\.\d\d\.2027$/.test(fields[0]))continue;
 const date=fields[0].split('.').reverse().join('-');
 if(byDate.has(date))assert.deepEqual(fields.slice(2),byDate.get(date));
 byDate.set(date,fields.slice(2));
}
assert.equal(byDate.size,365);
assert.deepEqual([...byDate].sort().map(([d,c])=>[d,...c]),days);
out.url=url;
const cases={catalog:pos(entry),district:[51.68686,7.12526],station:[51.68286,7.13126],fatih:[51.67916,7.12455],youth:[51.68771,7.12455],halternHamm:[51.72056,7.17091],hammBossendorf:[51.7274,7.18496],bossendorf:[51.72894,7.18506],marl:pos(catalog.find(r=>r.id==='XZZG5')),hammCity:pos(catalog.find(r=>r.id==='AKV3C'))};
assert.deepEqual(pos(legacy.find(r=>r.id===10200)),cases.hammCity);
for(const model of ['default','moving-sun-first']){
 const group=out.models[model]={};
 const errors=([latitude,longitude])=>days.map(([date,...clocks])=>{
  const opts={...entry,latitude,longitude,date,diyanetProfile:'world',polar:'seasonal'};
  if(model!=='default')opts.diyanetDawnTransition=model;
  const v=calc(opts);
  return keys.map((k,i)=>Math.abs((minutes(v[k].time)-minutes(clocks[i])+2160)%1440-720));
 });
 const base=errors(cases.catalog);
 for(const [label,point] of Object.entries(cases)){
  const e=errors(point);
  const byTolerance=[0,1,2,3].map(t=>{
   const counts=keys.map(()=>0),gain=keys.map(()=>0),loss=keys.map(()=>0);
   e.forEach((day,d)=>day.forEach((v,i)=>{
    const was=base[d][i]<=t,is=v<=t;
    counts[i]+=+is; gain[i]+=+(is&&!was);loss[i]+=+(was&&!is);
   }));
   return {counts,gain,loss};
  });
  const km=label==='catalog'?0:inverse(point,cases.catalog).km;
  const first=days.find(([date])=>missingModelDawn(Date.parse(date)/86400000,...point))[0];
  group[label]={point,km,first,byTolerance};
  console.log(model,label,first,km.toFixed(2),byTolerance.map(r=>[sum(r.counts),sum(r.gain),sum(r.loss)].join('/')).join(' '));
 }
}
assert.deepEqual(out.models.default.catalog.byTolerance[1].counts,[238,365,365,365,365,246]);
writeFileSync('site/calendar/review/marl-hamm.json',JSON.stringify(out,null,2)+'\n');
