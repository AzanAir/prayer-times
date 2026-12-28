// QCH publication controls. Only aggregate counts go into the report.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const sites=[["NPZJS",25.251557,51.564826],["map",25.2856,51.5264],["city",25.28545,51.53096]];
const files=process.argv.slice(2);
const solar=new Map(readFileSync(files.pop(),"utf8").trim().split(/\r?\n/).map(line=>{
 const [date,...values]=line.split(",");
 assert.equal(values.length,3);
 return [date,values.map(Number)];
}));
assert.equal(solar.size,237);
const starts=[null,"2026-04-18","2026-11-11","2026-05-18","2026-06-16","2026-07-15"];
assert.equal(files.length,starts.length);
const periods=[],dates=new Set();
for(const [i,path] of files.entries()){
 const rows=readFileSync(path,"utf8").trim().split(/\r?\n/).sort();
 assert.equal(rows.length,i===1||i===5?30:i?29:90);
 const points=sites.map(([id])=>({id,rounded:keys.map(()=>[0,0,0,0]),check:[0,0,0,0],lostExact:0,maxSeconds:0,raw:keys.map(()=>[0,0,0,0]),doha:keys.map(()=>[0,0,0,0]),evening:keys.map(()=>[0,0,0,0]),eveningLoss:keys.map(()=>[0,0,0,0]),loss:keys.map(()=>[0,0,0,0])}));
 const misses=[];
 for(const [index,line] of rows.entries()){
  const [date,...values]=line.split(",");
  assert.ok(!dates.has(date));dates.add(date);
  if(i)assert.equal(date,new Date(Date.parse(starts[i])+index*86400000).toISOString().slice(0,10));
  assert.equal(values.length,6);
  const target=values.map(v=>{
   assert.match(v,/^(?:[01]?\d|2[0-3]):[0-5]\d$/);
   return parseInt(v)*60+Number(v.slice(-2));
  });
  assert.equal(target[5]-target[4],90);
  for(const [j,[,latitude,longitude]] of sites.entries()){
   const options={latitude,longitude,date,timezone:"Asia/Qatar",method:"qatar"};
   const raw=calc(options),trial=calc({...options,regionalProfile:"doha"});
   const evening=calc({...options,regionalProfile:"doha-evening"});
   assert.equal(evening.isha.utcMinute-evening.maghrib.utcMinute,90);
   assert.deepEqual(evening.imsak,raw.imsak);
   const p=points[j];
   const sunset=new SolarTime(new Date(date),{latitude,longitude}).sunset*60+180;
   const independent=solar.get(date)[j];
   p.maxSeconds=Math.max(p.maxSeconds,Math.abs(sunset-independent)*60);
   const other=Math.ceil(independent)+2-target[4];
   for(let n=0;n<=3;n++)p.check[n]+=Number(Math.abs(other)<=n);
   const delta=Math.ceil(sunset)+2-target[4];
   if(delta!==0&&evening.maghrib.utcMinute-Date.parse(date)/60000+180===target[4])p.lostExact++;

   for(const [k,key] of keys.entries()){
    const diff=e=>e[key].utcMinute-Date.parse(date)/60000+180-target[k];
    const a=diff(raw),b=diff(trial),c=diff(evening);
    assert.deepEqual(evening[key],(k>=4?trial:raw)[key]);
    if(!j&&Math.abs(a)>3)misses.push([date,key,a,b]);
    for(let n=0;n<=3;n++){
     const ok=Math.abs(a)<=n,after=Math.abs(b)<=n;
     p.rounded[k][n]+=Number(Math.abs(k<4?b:delta)<=n);
     p.evening[k][n]+=+(Math.abs(c)<=n);
     p.eveningLoss[k][n]+=+(ok&&Math.abs(c)>n);
     p.raw[k][n]+=+ok;p.doha[k][n]+=+after;p.loss[k][n]+=+(ok&&!after);
    }
   }
  }
 }
 periods.push({days:rows.length,start:rows[0].slice(0,10),end:rows.at(-1).slice(0,10),
  sha256:createHash("sha256").update(rows.join("\n")).digest("hex"),points,misses});
}
assert.equal(dates.size,237);
writeFileSync(new URL("../site/calendar/review/doha-windows.json",import.meta.url),JSON.stringify(periods,null,2)+"\n");
