// node research/catalog-year.mjs 2027 output.json catalog1.json catalog2.json
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
import {readFileSync,writeFileSync} from 'node:fs';
import {calculatePrayerEvents,calculateOvernightEvents} from '../dist/index.js';
import {offsetResolver} from '../dist/timezone.js';

const [year,out,...files]=isMainThread?process.argv.slice(2):[workerData.year];
if(!/^20\d{2}$/.test(year)) throw Error("Missing audit year");
const days=(Date.UTC(+year+1,0,1)-Date.UTC(+year,0,1))/86400000;
const key=r=>JSON.stringify([r.latitude,r.longitude,r.timezone]);
if(isMainThread){
 const sets=files.map(f=>JSON.parse(readFileSync(f)));
 const unique=[...new Map(sets.flat().map(r=>[key(r),r])).values()];
 const results=new Map((await Promise.all(Array.from({length:6},(_,i)=>new Promise((resolve,reject)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:{year,rows:unique.filter((_,k)=>k%6===i)}});
  w.on('message',resolve);w.on('error',reject);
 })))).flat());
 const report=sets.map(rows=>['experimental','mwl'].map(method=>{
  const stats={method,locations:rows.length,complete:0,days:{},exceptions:[]};
  for(const r of rows){
   const counts=results.get(key(r))[method];
   if(Object.values(counts).reduce((a,b)=>a+b,0)!==days)throw Error("Missing days");
   for(const [k,n] of Object.entries(counts))stats.days[k]=(stats.days[k]??0)+n;
   if(Object.keys(counts).length===1&&counts.ok)stats.complete++;
   else stats.exceptions.push({id:r.id,counts});
  }
  console.log(stats.method,stats.locations,stats.complete,stats.days);
  return stats;
 }));
 writeFileSync(out,JSON.stringify({year,report},null,2));
}else{
 const dates=Array.from({length:(Date.UTC(+year+1,0,1)-Date.UTC(+year,0,1))/86400000},(_,i)=>new Date(Date.UTC(+year,0,i+1)).toISOString().slice(0,10));
 function run(r,experimental){
  const count={};
  let prev=-Infinity;
  const zone=experimental?r.timezone:offsetResolver(r.timezone);
  for(const date of dates){
   let state='ok';
   try{
    const options={...r,date,timezone:zone,method:experimental?'diyanet-experimental':'mwl'};
    const e=experimental?calculatePrayerEvents(options):calculateOvernightEvents(options);
    for(const k of ['fajr','sunrise','dhuhr','asr','maghrib','isha']){
     if(!(e[k].utcMinute>prev))state='order';
     prev=e[k].utcMinute;
    }
    if(e.dhuhr.dayOffset!==0)state='noonOutsideDate';
   }catch(error){
    if(experimental&&error.message==='turkey_experimental_unsupported_profile')return {unsupported:dates.length};
    state=error.message; prev=-Infinity;
   }
   count[state]=(count[state]??0)+1;
  }
  return count;
 }
 parentPort.postMessage(workerData.rows.map(r=>[key(r),{experimental:run(r,true),mwl:run(r,false)}]));
}
