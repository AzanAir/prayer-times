import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,createCatalogCalculator} from "../dist/index.js";
import r from "../site/calendar/review/gulf100.json" with {type:"json"};
import previous from "../site/calendar/review/gulf48.json" with {type:"json"};
import {calculator} from "./calculator-helper.mjs";
const hash=()=>createHash("sha256");
test("Manama printed angle pair and fixed interval differ only at Isha",()=>{
 assert.equal(r.history.length,4);
 for(const row of r.history){
  const digest=hash();
  for(let day=1;day<=31;day++){
   const date=row.month+"-"+String(day).padStart(2,"0");
   const q={...r.manama,date,method:row.method};
   const e=calculatePrayerEvents(q);
   const other=calculatePrayerEvents({...q,method:"gulf"});
   assert.deepEqual({...e,isha:other.isha},other);
   for(const k of r.keys)digest.update(e[k].utcMinute+"\n");
  }
  assert.equal(digest.digest("hex"),row.forecast);
  assert.equal(row.counts[0][1],31);
  assert.equal(row.counts[5][3],row.method==="egypt"?31:row.month==="1990-01"?0:9);
  assert.ok(row.gap[1]<90);
 }
});
test("Paired comparisons retain the source points and keep Gulf out of the regional score",()=>{
 const calc=createCatalogCalculator(previous.sites);
 assert.equal(previous.kind,"contrast");
 assert.equal(r.compared.length,14);
 for(const row of r.compared){
  const p=previous.sites.find(s=>s.id===row.id);
  assert.equal(row.days,p.days);
  const digest=hash();
  let n=0;
  for(const [start,end] of p.ranges)for(let t=Date.parse(start);t<=Date.parse(end);t+=86400000){
   const date=new Date(t).toISOString().slice(0,10),v=row.variant;
   const method=({"split-gulf":"gulf",angles:"karachi","split-angles":"karachi",ramadan:"umm-al-qura","doha-id":"qatar"})[v]??v;
   const o={date,method,ramadanNight:v==="ramadan"&&date>="2027-02-08"&&date<="2027-03-08"};
   const local=calc(p.id,{...o,catalogProfile:v==="doha-id"?"local":"standard"});
   const az=point=>calculatePrayerEvents({...o,...point,timezone:p.timezone});
   const morning=v.startsWith("split-")?az(r.east):local;
   const evening=v.startsWith("split-")?az(r.west):local;
   r.keys.forEach((key,i)=>digest.update((i<2?morning:evening)[key].utcMinute+"\n"));
   n++;
  }
  assert.equal(n,row.days);
  assert.equal(digest.digest("hex"),row.digest);
  if(row.variant==="gulf")assert.deepEqual(row.counts,p.counts);
 }
});
test("Gulf calculator explains the preset and leaves it selected",()=>{
 for(const lang of [true,false]){
  const {get,point,select}=calculator("",lang);
  point("2025-03-01",26.219616,50.581836,"Asia/Bahrain");
  assert.equal(select("gulf").method,"gulf");
  assert.match(get("warning").textContent,/19[.,]5°.*90/);
  select("mwl");
  assert.doesNotMatch(get("warning").textContent,/19[.,]5°.*90/);
 }
});
