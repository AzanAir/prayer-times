import {calculateDiyanetEstimate as calc} from '../dist/index.js';
import {inverse} from './reference-distance.mjs';
import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL("..",import.meta.url)));
const json=p=>JSON.parse(read(p));
const local='../backend/.local/';
const catalog=json('../location-catalog/locations.json');
const archived=json(local+'docs-next/valid.json'),legacy=json(local+'locations-29.json');
const menu=read(local+'location-review/14938-page.html','utf8');
const review=json('site/calendar/review/twilight-inspection.json').residuals;
const index=json(process.argv[2]);
const keys=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
const minutes=t=>parseInt(t)*60+Number(t.slice(-2));
const pos=p=>[p.latitude,p.longitude];
const out={keys,toleranceMinutes:[0,1,2,3],sites:{}};
const sum=arr=>arr.reduce((a,b)=>a+b,0);
for(const [id,n,slug,centreId,alternates] of [
 ['BUN4C',14949,'amangeldy-taldy-kurgan','RBA7A',{mapcarta:[44.94765,78.08893],oneKz:[44.946389,78.092222]}],
 ['SHJ5L',14935,'karazharekibastuz','FA8J3',{oneKz:[52.205556,74.715]}]
]){
 const entry=catalog.find(r=>r.id===id);
 const detail=json(local+'docs-next/detail-'+n+'.json');
 const prior=legacy.find(r=>r.id===n);
 const path='/en-US/'+n+'/prayer-time-for-'+slug;
 assert.equal(prior.city,detail.name+' · KAZAKHSTAN');
 assert.equal(detail.id,String(n));
 assert.ok(menu.includes('<option value="'+n+'" data-url="'+path+'">'+detail.name+'</option>'));
 assert.deepEqual(pos(entry),pos(prior));
 assert.equal(entry.timezone,prior.timezone);
 const rows=archived.find(r=>r.id===id).days;
 assert.equal(rows.length,365);
 assert.deepEqual(rows,index[id].old);
 const errors=([latitude,longitude])=>rows.map(([date,...clocks],d)=>{
  assert.equal(date,new Date(Date.UTC(2027,0,1+d)).toISOString().slice(0,10));
  assert.equal(clocks.length,6);
  const v=calc({...entry,latitude,longitude,date,diyanetProfile:'world',polar:'seasonal',diyanetDawnTransition:'moving-sun-first'});
  return keys.map((k,i)=>{
   const e=(minutes(v[k].time)-minutes(clocks[i])+2160)%1440-720;
   assert.ok(Number.isInteger(e));
   return e;
  });
 });
 const base=errors(pos(entry));
 const misses=base.flatMap((day,d)=>day.flatMap((e,i)=>Math.abs(e)>1?[{date:rows[d][0],key:keys[i],before:e}]:[]));
 assert.deepEqual(misses,review.filter(r=>r.id===id).map(({date,key,before})=>({date,key,before})).sort((a,b)=>a.date.localeCompare(b.date)));
 const site=out.sites[id]={menuPath:path,name:detail.name,misses,points:{}};
 for(const [label,point] of Object.entries({catalog:pos(entry),...alternates,[centreId]:pos(catalog.find(r=>r.id===centreId))})){
  const e=label==='catalog'?base:errors(point);
  const byTolerance=out.toleranceMinutes.map(t=>{
   const counts=keys.map(()=>0),gain=keys.map(()=>0),loss=keys.map(()=>0);
   e.forEach((day,d)=>day.forEach((v,i)=>{
    const was=Math.abs(base[d][i])<=t,is=Math.abs(v)<=t;
    counts[i]+=+is; gain[i]+=+(is&&!was);loss[i]+=+(was&&!is);
   }));
   return {counts,gain,loss};
  });
  const km=label==='catalog'?0:inverse(point,pos(entry)).km;
  site.points[label]={point,km,byTolerance};
  console.log(id,label,km,byTolerance.map(r=>[sum(r.counts),sum(r.gain),sum(r.loss)].join('/')).join(' '));
 }
}
writeFileSync('site/calendar/review/steppe-points.json',JSON.stringify(out,null,2)+'\n');
