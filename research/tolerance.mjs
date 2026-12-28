// Rebuild from current signed histograms and unadjusted daily Diyanet differences. Only aggregate counts go to the site.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import assert from "node:assert/strict";
import {calendars} from "./calendar-sources.mjs";
import {byCode} from "./continent-groups.mjs";
const dir=new URL("../site/calendar/review/",import.meta.url);
const {groups,countries}=JSON.parse(readFileSync(new URL("coverage.json",dir)));
const methods={},regions={},country={};
const bucket=(out,k)=>out[k]??=Array.from({length:6},()=>[0,0,0,0,0]);
function add(rows,diff){
 assert.equal(diff.length,6);
 diff.forEach((v,i)=>{
  if(v===null)return;
  assert.ok(Number.isInteger(v));
  rows[i][0]++;
  for(let n=0;n<=3;n++)rows[i][1+n]+=+(Math.abs(v)<=n);
 });
}
for(const id of Object.keys(calendars)){
 const seen=new Set(),rows=bucket(methods,id);
 if(id!=="diyanet"){
  const {hist}=JSON.parse(readFileSync(new URL("../"+id+".json",dir)));
  assert.equal(hist.length,6);
  hist.forEach((bins,i)=>{
   for(const [delta,count] of Object.entries(bins)){
    assert.ok(Number.isInteger(Number(delta))&&Number.isInteger(count)&&count>=0);
    rows[i][0]+=count;
    for(let n=0;n<=3;n++)if(Math.abs(Number(delta))<=n)rows[i][1+n]+=count;
   }
  });
  continue;
 }
 for(const line of readFileSync(join(process.argv[2],id+".jsonl"),"utf8").trim().split(/\r?\n/)){
  const {id:location,date,country:code,diff}=JSON.parse(line);
  const key=location+"@"+date;
  assert.ok(!seen.has(key),id+" "+key);
  seen.add(key);
  if(["TR","DE"].includes(code))add(rows,diff);

  const region=byCode[code];
  assert.ok(region);
  add(bucket(country,code),diff);
  for(const name of ["world",region,...(["SA","NA"].includes(region)?["americas"]:[])])add(bucket(regions,name),diff);
 }
}
for(const [k,d] of Object.entries(countries))assert.deepEqual(country[k].map(a=>a.slice(0,3)),d.events);
for(const [k,d] of Object.entries(groups))assert.deepEqual((k==="auto"?methods.diyanet:regions[k]).map(a=>a.slice(0,3)),d.events);
const data={methods,regions,country};
const csv=["scope,id,event,observed,exact,within_1,within_2,within_3,min_minutes_for_99_through_3"];
for(const [scope,map] of Object.entries(data))for(const [id,rows] of Object.entries(map))rows.forEach((r,i)=>{
 const level=r.slice(1).findIndex(v=>v*100>=99*r[0]);
 const result=!r[0]?"missing":scope==="methods"&&calendars[id][0]==="contrast"?"contrast":level<0?">3":level;
 csv.push([scope,id,["fajr","sunrise","dhuhr","asr","maghrib","isha"][i],...r,result].join(","));
});
writeFileSync(new URL("tolerance.json",dir),JSON.stringify(data)+"\n");
writeFileSync(new URL("tolerance.csv",dir),csv.join("\n")+"\n");
