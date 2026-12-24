// Offline. node research/global-audit.mjs output-dir locations.json 2027 all
import {createHash} from 'node:crypto';
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {readFileSync,writeFileSync,mkdirSync,existsSync,readdirSync,renameSync} from 'node:fs';
import {calculateOvernightEvents,methods} from '../dist/index.js';
import {offsetResolver} from '../dist/timezone.js';

const [dir,file,years,mode]=process.argv.slice(2);
if(isMainThread){
 if(!dir||!file||!/^20[0-9]{2}(,20[0-9]{2})*$/.test(years)||!['core','all'].includes(mode))
  throw Error('Expected output-dir locations.json year[,year] all|core');
 const input=readFileSync(file);
 const rows=JSON.parse(input);
 if(!rows.length||new Set(rows.map(r=>r.id)).size!==rows.length||rows.some(r=>r.id==null))
  throw Error('Expected nonempty locations with unique IDs');
 // Only resume runs with identical inputs, audit code, library and time zone data.
 const dist=new URL('../dist/',import.meta.url);
 const fingerprint=createHash('sha256').update(input).update(readFileSync(new URL(import.meta.url)))
  .update(JSON.stringify([years,mode,process.version,process.versions.tz,process.versions.icu]));
 for(const name of readdirSync(dist,{recursive:true}).filter(n=>n.endsWith('.js')).sort())
  fingerprint.update(name).update(readFileSync(new URL(name,dist)));
 const stamp=fingerprint.digest('hex');
 const queue=[];
 mkdirSync(dir,{recursive:true});
 const manifest=dir+'/audit.sha256';
 if(readdirSync(dir).length){
  if(!existsSync(manifest)||readFileSync(manifest,'utf8')!==stamp)
   throw Error('Audit inputs changed. Choose a fresh output directory.');
 }else writeFileSync(manifest,stamp,{flag:'wx'});
 for(const year of years.split(',').map(Number)){
  for(let i=0;i<rows.length;i+=20){
   const path=dir+'/'+year+'-'+i+'.json';
   if(existsSync(path)) JSON.parse(readFileSync(path));
   else queue.push({year,path,rows:rows.slice(i,i+20),mode});
  }
 }
 const total=queue.length;
 let done=0;
 for(let i=0;i<Math.min(4,total);i++){
  const worker=new Worker(new URL(import.meta.url));
  function next(){
   if(queue.length) worker.postMessage(queue.shift());
   else worker.terminate();
  }
  worker.on('message',({path,result})=>{
   writeFileSync(path+'.tmp',JSON.stringify(result));
   renameSync(path+'.tmp',path);
   if(++done%10===0||done===total) console.log(new Date().toISOString(),done,total);
   next();
  });
  next();
 }
}else parentPort.on('message',({year,path,rows,mode})=>{
 const start=Date.UTC(year,0,1);
 const days=(Date.UTC(year+1,0,1)-start)/86400000;
 const dates=Array.from({length:days+1},(_,d)=>new Date(start+(d-1)*86400000).toISOString().slice(0,10));
 const result=[];
 for(const row of rows){
  const offset=offsetResolver(row.timezone);
  const cache=new Map();
  const zone=t=>{
   if(!cache.has(t)) cache.set(t,offset(t));
   return cache.get(t);
  };
  const profiles=mode==='all'?[...methods,'diyanet-experimental']:['mwl','diyanet-experimental'];
  for(const method of profiles){
   const counts={},first={};
   let previous=-Infinity;
   for(const date of dates){
    let state='ok';
    try{
     const e=calculateOvernightEvents({latitude:row.latitude,longitude:row.longitude,date,method,
       timezone:method==='diyanet-experimental'?row.timezone:zone});
     for(const k of ['fajr','sunrise','dhuhr','asr','maghrib','isha']){
      if(!(e[k].utcMinute>previous))state='order';
      previous=e[k].utcMinute;
     }
     if(e.dhuhr.dayOffset!==0)state='noonOutsideDate';
    }catch(error){
     if(error.message==='turkey_experimental_unsupported_profile'){counts.unsupported=days;break;}
     if(!['local_prayer_night_collision','local_prayer_unresolved','local_prayer_outside_day'].includes(error.message))throw error;
     state=error.message;previous=-Infinity;
    }
    if(date===dates[0])continue;
    counts[state]=(counts[state]??0)+1;
    if(state!=='ok') first[state]??=date;
   }
   if(counts.ok!==days)result.push({id:row.id,method,counts,first});
  }
 }
 parentPort.postMessage({path,result});
});
