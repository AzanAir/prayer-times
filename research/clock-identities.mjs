// Inputs are private. Only aggregate comparisons are written to the site.
import {readFileSync as read, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateJakimZoneEvents as calc} from "../dist/index.js";
const root=process.argv[2];
function load(file,hash){
 const raw=read(root+"/"+file+".json");
 assert.equal(createHash("sha256").update(raw).digest("hex"),hash);
 return JSON.parse(raw);
}
const {sites,search}=load("asia28/report","585aed6d54e289541374e205860e0ac229e3e831db8f64f67967eb48d0cde41d");
assert.equal(new Set(sites.map(r=>r.id)).size,61);
for(const s of Object.values(search)){
 assert.deepEqual(s["Altay Bayan Olgey"],["3A9RX"]);
 assert.deepEqual(s["Govi Altay"],["AP9XQ"]);
}
const candidates=sites.map(({id,stats})=>({id,hits:stats.map(r=>r.total)}));
assert.deepEqual(candidates.filter(r=>r.hits.includes(2190)),[{id:"AP9XQ",hits:[2190,0]}]);
const summary=load("isna28/summary","41c801ed5d0b2bbb17bd8a2289611f8b2c8b490c475a9a2440fc4b7e3ced002b");
const detail=load("isna28/detail","5ea253b54788c8ff32e34ae940dc6ab68b5c65e03b69c1ebd58fca82605e0662");
const changes=[];
const days=Object.values(detail).flat().length;
assert.equal(days,2151);
for(const [site,rows] of Object.entries(detail)){
 for(const [i,row] of rows.entries()){
  if(i<8||i+8>rows.length||row.dst===rows[i-1].dst)continue;
  const span=rows.slice(i-8,i+8);
  if(Date.parse(span[15].date)-Date.parse(span[0].date)!==15*86400000)continue;
  const diff=[0,1].map(j=>Number((span.reduce((s,r,k)=>s+(k<8?-1:1)*r.errors[j],0)/8).toFixed(3)));
  assert.deepEqual(diff,summary[site+row.date.slice(0,4)][row.date].diff);
  changes.push({site,date:row.date,diff});
 }
}
assert.equal(changes.length,11);
const paper=load("jakim28/newspaper","65aead8e23ce2db3ee1c66f57de2c8403f4eed91f970ff76f2824b3e5d5240f3");
const {files,stats}=load("jakim28/stats","193e151a6e4b9634d69a535def014f8233d63cc570969f319e8689706f8fe89b");
const raw=read(root+"/jakim/SGR01-2022.json");
assert.equal(createHash("sha256").update(raw).digest("hex"),files.SGR01);
const pts=[...JSON.parse(read("site/calendar/review/zones.json")).SGR01.points,[2.63475,101+37/60+35.6/3600]].map(([latitude,longitude])=>({latitude,longitude}));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const m=s=>parseInt(s)*60+Number(s.slice(-2));
const trials={};
for(const n of [1,3]){
 const results=keys.map(()=>[0,0]);
 const rows=JSON.parse(raw).prayerTime;
 assert.equal(rows.length,365);
 for(const [j,l] of rows.entries()){
  const day=new Date(Date.UTC(2022,0,j+1)),date=day.toISOString().slice(0,10);
  assert.equal(l.date,date.slice(-2)+"-"+"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[day.getUTCMonth()]+"-2022");
  const v=keys.map(k=>l[k==="sunrise"?"syuruk":k].slice(0,5));
  const r=calc({date,points:pts.slice(0,n)});
  keys.forEach((k,i)=>{
   const diff=m(r[k].time)-m(v[i])-(n===1&&i===1?2:0);
   results[i][0]+=+(diff===0);
   results[i][1]+=+(Math.abs(diff)<=1);
  });
 }
 trials[n]=results;
}
const paperDays=Object.values(paper).flatMap(r=>r.rows);
assert.equal(paperDays.length,14);
const selangor={trials,paperDays:paperDays.length,paperMiss:paperDays.filter(d=>Math.abs(d.baselineDelta)>1).length,
 zones:Object.keys(stats).length,otherFive:stats.WLY01.sameOtherFive,fullOnMiss:Object.values(stats).reduce((s,r)=>s+r.sameAllOnMiss,0)};
assert.equal(selangor.paperMiss,9);
assert.equal(selangor.fullOnMiss,2);
writeFileSync("site/calendar/review/clock-identities.json",JSON.stringify({candidates,days,changes,selangor},null,2)+"\n");
