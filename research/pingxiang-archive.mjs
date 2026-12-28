import {calculateDiyanetEstimate as calc} from '../dist/index.js';
import {inverse} from './reference-distance.mjs';
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL("..",import.meta.url)));
const json=p=>JSON.parse(read(p));
const local='../backend/.local/';
const catalog=json('../location-catalog/locations.json');
const archived=json(local+'annual103/prior184.json'),legacy=json(local+'locations-29.json');
const keys=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
const minutes=t=>parseInt(t)*60+Number(t.slice(-2));
const pos=p=>[p.latitude,p.longitude];
const out={keys,sites:{}};
const sum=arr=>arr.reduce((a,b)=>a+b,0);
const jiangxi=pos(catalog.find(r=>r.id==='SXHWY'));
const guangxi=pos(catalog.find(r=>r.id==='7G83P'));
const historical=[27.66,113.83];
const [whole,fraction]=historical[1].toFixed(2).split('.');
const swapped=Number(whole+'.'+[...fraction].reverse().join(''));
for(const [id,n,slug,han] of [['SXHWY',12533,'jiangxi','萍乡'],['7G83P',12532,'gzar','凭祥']]){
 const entry=catalog.find(r=>r.id===id);
 assert.ok(entry.city.startsWith(han+' ·'));
 const {url,days}=archived.find(r=>r.id===id);
 assert.equal(url,'https://namazvakitleri.diyanet.gov.tr/en-US/'+n+'/pingxiang-'+slug+'-prayer-times');
 const html=read(local+'location-review/'+n+'-page.html','utf8');
 assert.ok(html.includes('<link rel="canonical" href="'+url+'"'));
 assert.deepEqual(pos(legacy.find(r=>r.id===n)),jiangxi);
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
 const site=out.sites[id]={url,days:byDate.size,angle:Number(html.match(/Qibla Angle<\/div>\s*<div class="tpt-time">(\d+)/)[1]),cases:{}};
 const cases=id==='SXHWY'?{catalog:jiangxi,otherCity:guangxi,study:historical,studySwapped:[historical[0],swapped],catalogLatSwapped:[jiangxi[0],swapped],decimalMinutes:[jiangxi[0],113+38/60],catalogTwoMinutes:[...jiangxi,2],publishedFit:[27.634,113.38]}:{catalog:guangxi,otherCity:jiangxi};
 for(const [label,[latitude,longitude,shift=0]] of Object.entries(cases)){
  const exact=keys.map(()=>0),within=keys.map(()=>0),within2=keys.map(()=>0),outside=keys.map(()=>0);
  for(const [date,...clocks] of days){
   const v=calc({...entry,latitude,longitude,date,diyanetProfile:'world',polar:'seasonal',diyanetDawnTransition:'moving-sun-first'});
   keys.forEach((k,i)=>{
    const error=Math.abs((minutes(v[k].time)+shift-minutes(clocks[i])+2160)%1440-720);
    assert.ok(Number.isInteger(error));
    exact[i]+=+(error===0);within[i]+=+(error<=1);within2[i]+=+(error<=2);outside[i]+=+(error>3);
   });
  }
  site.cases[label]={latitude,longitude,shift,angle:inverse([latitude,longitude]).angle,exact,within,within2,outside};
  console.log(id,label,inverse([latitude,longitude]).angle.toFixed(3),sum(exact),sum(within),sum(within2),sum(outside));
 }
}
assert.equal(sum(out.sites.SXHWY.cases.catalog.within),260);
assert.equal(sum(out.sites.SXHWY.cases.publishedFit.exact),2186);
writeFileSync('site/calendar/review/pingxiang-archive.json',JSON.stringify(out,null,2)+'\n');
