// Inputs in date,Fajr,Sunrise,Dhuhr,Asr,Maghrib,Isha order.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const seen=new Set(),results={};
const minute=v=>parseInt(v)*60+Number(v.slice(-2));
for(const [j,path] of process.argv.slice(2).entries()){
 const input=readFileSync(path,"utf8").trim().split(/\r?\n/).sort();
 assert.equal(input.length,[90,29][j]);
 const r=results[j?"holdout":"development"]={days:input.length,lost:0,base:keys.map(()=>0),events:keys.map(()=>[0,0,0])};
 for(const [i,line] of input.entries()){
  const [date,...clocks]=line.split(",");
  assert.ok(!seen.has(date));seen.add(date);
  if(j)assert.equal(date,new Date(Date.UTC(2026,3,18+i)).toISOString().slice(0,10));
  const o={method:"qatar",date,latitude:25.251557,longitude:51.564826,timezone:"Asia/Qatar"};
  const a=calc(o),b=calc({...o,regionalProfile:"doha"});
  assert.equal(b.isha.utcMinute-b.maghrib.utcMinute,90);
  assert.equal(b.fajr.utcMinute-b.imsak.utcMinute,10);
  keys.forEach((k,i)=>{
   assert.match(clocks[i],/^(?:[01]?\d|2[0-3]):[0-5]\d$/);
   const v=minute(clocks[i]),before=Math.abs(minute(a[k].time)-v)<=1,d=minute(b[k].time)-v;
   r.base[i]+=+before;r.lost+=+(before&&Math.abs(d)>1);
   r.events[i][0]++;r.events[i][1]+=+(d===0);r.events[i][2]+=+(Math.abs(d)<=1);
  });
 }
}
assert.equal(seen.size,119);
writeFileSync(new URL("../site/calendar/review/doha.json",import.meta.url),JSON.stringify(results,null,2)+"\n");
