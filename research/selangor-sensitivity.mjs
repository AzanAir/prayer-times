// Identification experiment. None of the candidate coordinates are exported.
import {readFileSync as read,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculateJakimHistoricalZone} from "../dist/index.js";
const [folder,map,annual]=process.argv.slice(2);
const bytes=read(map);
assert.equal(createHash("sha256").update(bytes).digest("hex"),"c0dae0a101ffcc0d8d4c3c760511cbad734f5821ee0a7332e19ae162fcbd1b9d");
const features=JSON.parse(bytes).features;
const vertices=new Map();
function add(v){
 if(typeof v[0]==="number")vertices.set(v.join(","),{longitude:v[0],latitude:v[1]});
 else v.forEach(add);
}
for(const id of ["sepang","gombak","ulu-langat","ulu-selangor","petaling"])
 add(features.find(f=>f.id==="SGR-"+id).geometry.coordinates);
assert.equal(vertices.size,759);
const points=[...vertices.values(),
 {latitude:2+56/60+24/3600,longitude:101+54/60+41/3600},
 {latitude:3+44/60+30/3600,longitude:101+23/60+3/3600},
 {latitude:2+38/60+5.1/3600,longitude:101+37/60+35.6/3600}];
const minute=s=>parseInt(s)*60+Number(s.slice(3,5));
const years=[],days=[];
for(let year=2020;year<=2026;year++){
 const archive=JSON.parse(read(year===2026?annual:folder+"/SGR01-"+year+".json"));
 assert.equal(archive.zone,"SGR01");
 const n=new Date(Date.UTC(year,1,29)).getUTCMonth()===1?366:365;
 assert.equal(archive.prayerTime.length,n);
 const counts={year,n,standard:[0,0],edge:[0,0],west:[0,0],lost:0,gained:0};
 for(const [j,row] of archive.prayerTime.entries()){
  const d=new Date(Date.UTC(year,0,j+1)),date=d.toISOString().slice(0,10);
  assert.equal(row.date,date.slice(-2)+"-"+"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[d.getUTCMonth()]+"-"+year);
  const target=minute(row.syuruk);
  const errors=points.map(p=>Math.floor(new SolarTime(d,p).sunrise*60+480)-target);
  const standard=Math.min(...errors.slice(759)),edge=Math.min(...errors.slice(0,759));
  if(year!==2022)assert.equal(standard,minute(calculateJakimHistoricalZone({zone:"SGR01",date}).sunrise.time)-target);
  for(const [name,v] of Object.entries({standard,edge,west:errors[760]-2})){
   counts[name][0]+=+(v===0);counts[name][1]+=+(Math.abs(v)<=1);
  }
  counts.lost+=+(Math.abs(edge)>1&&Math.abs(standard)<=1);
  counts.gained+=+(Math.abs(edge)<=1&&Math.abs(standard)>1);
  days.push({year,standard,errors});
 }
 years.push(counts);
}
const all=points.map((_,i)=>days.map(d=>d.errors[i]));
const perfect22=all.filter(a=>a.every((e,j)=>days[j].year!==2022||Math.abs(e)<=1));
const losses=perfect22.map(a=>a.filter(e=>Math.abs(e)>1).length);
const result={years,single:{count:perfect22.length,min:Math.min(...losses),max:Math.max(...losses)},pairs:[]};
// A too-early minute cannot be repaired by taking an earlier sunrise.
for(const allowed of [0,3]){
 const candidates=all.filter(a=>years.every(({year})=>a.filter((e,j)=>days[j].year===year&&e< -1).length<=allowed));
 const best={allowed,count:0,exact:0,leastExactLoss:days.length};
 for(const [i,a] of candidates.entries())for(let j=i+1;j<candidates.length;j++){
  const b=candidates[j];
  let misses=0,exact=0,loss=0;
  for(let k=0;k<days.length;k++){
   if(!k||days[k].year!==days[k-1].year)misses=0;
   const e=Math.min(a[k],b[k]);
   if(Math.abs(e)>1&&++misses>allowed)break;
   exact+=+(e===0);loss+=+(days[k].standard===0&&e!==0);
  }
  if(misses<=allowed){
   best.count++;best.exact=Math.max(best.exact,exact);
   best.leastExactLoss=Math.min(best.leastExactLoss,loss);
  }
 }
 result.pairs.push(best);
}
console.log(result.single,result.pairs);
writeFileSync(new URL("../site/calendar/review/selangor-sensitivity.json",import.meta.url),JSON.stringify(result)+"\n");
