// Fixed 2027 district points. The calendar is only a target, never a solver input.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync as read, writeFileSync} from "node:fs";
import {calculateJakim2027Trial} from "../dist/index.js";
import districts from "./selangor-2027.json" with {type:"json"};
const values=JSON.parse(read("test-data/private/swarm/jakim42/selangor.json"));
const previous=JSON.parse(read("site/calendar/review/selangor-year.json"));
const minutes=t=>parseInt(t)*60+Number(t.slice(-2));
const rows=[];
for(const {area,source,digest} of districts){
 const archive=read(process.argv[2]+"/"+area+".csv");
 assert.equal(createHash("sha256").update(archive).digest("hex"),digest);
 const target=archive.toString().trim().split("\n");
 const old=previous.find(r=>r.id===area);
 const s={area,source,n:0,library:0,jpl:0,ephem:0,both:0,split:0,early:0,maxEarlySeconds:0,wholeJpl:0,wholeEphem:0,protected:0,loss:0,exactLoss:0,swaps:[],misses:[]};
 assert.equal(values[area].length,365);
 for(const [i,[date,ref,j,p]] of values[area].entries()){
  assert.equal(Date.parse(date),Date.UTC(2027,0,i+1));
  assert.deepEqual(target[i].split(",").slice(0,2),[date,String(ref)]);
  assert.ok(Math.abs(j-p)<1);
  // Round each AFTER solving for the latest point. Reject ambiguous millisecond input.
  for(const v of [j,p])assert.ok(Math.abs(v-60*Math.round(v/60))>.001);
  const a=minutes(calculateJakim2027Trial({date,area}).fajr.time);
  const b=Math.ceil(j/60),c=Math.ceil(p/60);
  const guarded=Math.max(a,b,c);
  const hit=v=>Math.abs(v-ref)<=1;
  s.n++;
  s.library+=+hit(a);s.jpl+=+hit(b);s.ephem+=+hit(c);
  s.both+=+(b>ref+1&&c>ref+1);
  s.split+=+(hit(b)!==hit(c));
  s.early+=+(a*60<Math.min(j,p));
  s.maxEarlySeconds=Math.max(s.maxEarlySeconds,+(Math.max(j,p)-a*60).toFixed(3));
  const wholeJpl=Math.ceil(Math.floor(j)/60),wholeEphem=Math.ceil(Math.floor(p)/60);
  assert.equal(hit(wholeJpl),hit(wholeEphem));
  if(hit(wholeJpl)!==hit(a))s.swaps.push({date,library:a-ref,jpl:wholeJpl-ref,ephem:wholeEphem-ref});
  s.wholeJpl+=+hit(Math.ceil(Math.floor(j)/60));
  s.wholeEphem+=+hit(Math.ceil(Math.floor(p)/60));
  s.protected+=+hit(guarded);
  s.loss+=+(hit(a)&&!hit(guarded));
  s.exactLoss+=+(a===ref&&guarded!==ref);
  if(!hit(a)||!hit(b)||!hit(c)){
   assert.ok(b>=ref&&c>=ref&&a>=ref);
   s.misses.push({date,library:a-ref,jplSeconds:+(j-ref*60).toFixed(3),ephemSeconds:+(p-ref*60).toFixed(3)});
  }
 }
 assert.equal(s.library,old.events[0][2]);
 assert.deepEqual(s.misses.filter(d=>d.library>1).map(d=>d.date),old.misses.map(d=>d.date));
 assert.equal(s.n-s.protected,s.both+s.split);
 rows.push(s);
}
writeFileSync("site/calendar/review/selangor-minute.json",JSON.stringify(rows)+"\n");
