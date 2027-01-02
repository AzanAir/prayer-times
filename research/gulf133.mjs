import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents} from "../dist/index.js";
export const hash=b=>createHash("sha256").update(b).digest("hex");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const city={latitude:26.219616,longitude:50.581836};
const east={latitude:26.27117697,longitude:50.67353633};
const west={latitude:26.2332,longitude:50.4541};
const minute=t=>Number(t.split(":")[0])*60+Number(t.slice(-2));
export function forecast(mode,indices){
 const method=mode.endsWith("angles")?"karachi":"gulf";
 const split=mode.startsWith("split-");
 return indices.map(i=>{
  const date=new Date(Date.UTC(2024,2,11+i)).toISOString().slice(0,10);
  const opts={method,date,timezone:"Asia/Bahrain",madhab:"standard"};
  const a=calculatePrayerEvents({...opts,...(split?east:city)});
  const b=split?calculatePrayerEvents({...opts,...west}):a;
  return keys.map((k,j)=>{
   const e=(j<2?a:b)[k];
   assert.equal(e.dayOffset,0);
   return minute(e.time);
  });
 });
}
if(import.meta.main){
 const raw=readFileSync("test-data/private/swarm/gulf133/index.json");
 const digest=hash(raw);
 assert.equal(digest,"d91739ce9f8c981fd3c5ac5da933af1eb6b92cd58c94c105911185a53fb48050");
 const pages=JSON.parse(raw);
 const clocks=[5,7,9].flatMap(p=>{
  assert.equal(pages[p].length,10);
  return pages[p].map((r,i)=>{
   if(p!==7){
    const d=new Date(Date.UTC(2024,2,11+(p-5)*5+i));
    const label=unit=>d.toLocaleString("en-US",{[unit]:"long",timeZone:"UTC"});
    assert.deepEqual(pages[p-1][i],[label("weekday"),String(1+(p-5)*5+i),"Ramadhan","1445",String(d.getUTCDate()),label("month"),"2024"]);
   }
   assert.equal(r.length,7);
   const times=r.slice(0,6).map((t,j)=>{assert.match(t,/^\d\d?:[0-5]\d$/);return minute(t)+(j>=3?720:0)});
   assert.ok(times.every((t,j)=>!j||times[j-1]<t));
   return times;
  });
 });
 const rows=[];
 for(const dated of [true,false]){
  const indices=clocks.map((_,i)=>i).filter(i=>(i<10||i>=20)===dated);
  const gaps=indices.map(i=>clocks[i][5]-clocks[i][4]);
  for(const mode of ["gulf","split-gulf","angles","split-angles"]){
   const series=forecast(mode,indices);
   const events=keys.map((event,j)=>{
    const diffs=indices.map((i,k)=>series[k][j]-clocks[i][j]);
    return {event,hits:[0,1,2,3].map(t=>diffs.filter(d=>Math.abs(d)<=t).length),min:Math.min(...diffs),max:Math.max(...diffs)};
   });
   rows.push({mode,dated,indices,gap:[Math.min(...gaps),Math.max(...gaps)],events,digest:hash(JSON.stringify(series))});
   console.log(mode,dated,rows.at(-1).gap,events.map(e=>e.hits.join("/")).join(" "));
  }
 }
 writeFileSync("site/calendar/review/gulf133.json",JSON.stringify({url:"https://www.islam.gov.bh/wp-content/uploads/2024/03/MOIA-Emsakia-Booklet-E-2024-4.pdf",digest,rows},null,2)+"\n");
}
