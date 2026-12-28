// Contains counts only. Lookup IDs are not necessarily catalog IDs.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {calendars} from "./calendar-sources.mjs";
import {calendarPoint} from "./calendar-point.mjs";
import assert from "node:assert/strict";
const out=new URL("../site/calendar/review/places.json",import.meta.url);
const catalog=new Map(JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url))).map(p=>[p.id,p]));
const places=[];
for(const method of Object.keys(calendars)){
 const rows=new Map(),sample=JSON.parse(readFileSync(new URL("../site/calendar/"+method+".json",import.meta.url)));
 const names=new Map((sample.points??[]).map(([id,name])=>[id,name]));
 for(const line of readFileSync(join(process.argv[2],method+".jsonl"),"utf8").trim().split(/\r?\n/)){
  const {id,date,country,diff,lat,lon}=JSON.parse(line);
  if(!rows.has(id)){
   const kirovsk=id==="NMV5Q"&&method==="diyanet";
   const point=kirovsk?calendarPoint(catalog,{id,url:"https://namazvakitleri.diyanet.gov.tr/en-US/16010/"}):catalog.get(id);
   if(method==="diyanet"){
    assert.equal(point.latitude,lat);
    assert.equal(point.longitude,lon);
   }
   const name=names.get(id)??point?.city??id;
   rows.set(id,{method,name,code:country??point?.countryCode??"",days:0,start:date,end:date,hour:0,windows:diff.map(()=>[0,0]),events:diff.map(()=>[0,0,0])});
  }
  const p=rows.get(id);
  p.days++;
  if(date<p.start)p.start=date;
  if(date>p.end)p.end=date;
  if(diff.every(v=>v!==null&&Math.abs(v-60)<=1)||diff.every(v=>v!==null&&Math.abs(v+60)<=1))p.hour++;
  diff.forEach((v,i)=>{
   if(v===null)return;
   for(const k of [2,3])p.windows[i][k-2]+=+(Math.abs(v)<=k);
   assert.ok(Number.isInteger(v));p.events[i][0]++;p.events[i][1]+=+(v===0);p.events[i][2]+=+(Math.abs(v)<=1);
  });
 }
 assert.equal(rows.size,sample.locations,method);
 for(const [i,h] of sample.hist.entries()){
  const sum=[0,0,0];
  for(const p of rows.values())p.events[i].forEach((n,j)=>sum[j]+=n);
  for(const k of [2,3]){
   const count=Array.from(rows.values()).reduce((v,p)=>v+p.windows[i][k-2],0);
   assert.equal(count,Object.entries(h).reduce((v,[d,n])=>v+(Math.abs(Number(d))<=k?n:0),0),method);
  }
  assert.deepEqual(sum,[Object.values(h).reduce((a,b)=>a+b,0),h[0]??0,(h[0]??0)+(h[-1]??0)+(h[1]??0)],method);
 }
 places.push(...rows.values());
}
writeFileSync(out,JSON.stringify(places)+"\n");
console.log(places.length,places.filter(p=>p.method==="diyanet"&&p.hour).length,places.reduce((s,p)=>s+(p.method==="diyanet"?p.hour:0),0));
