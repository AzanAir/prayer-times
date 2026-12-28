// Local print forecasts only. Never feed projected minutes back into history.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {priorFajrShift} from "./prior-fajr.mjs";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents} from "../dist/index.js";

const read=(path,hash)=>{
 const data=readFileSync(process.argv[2]+"/"+path,"utf8");
 assert.equal(createHash("sha256").update(data).digest("hex"),hash);
 return data;
};
const {sites,rows}=JSON.parse(read("king4/samples.json","a8b5b63ef856bc180a151ec95cf1404da0415afcdaa32bbfbf4261f1b21c8037"));
const cleveland=JSON.parse(read("isna6/inputs.json","f655c5cc4818f409b674918e53c4ba4d8c650a1f47a624838d5a6f96ed9778fd"));
sites.cleveland=[...cleveland.points[0],"America/New_York","standard"];
for(const [date,west,t] of cleveland.rows)rows.push({site:"cleveland",date,west,t:t.map(v=>v+west)});
const cross=new Map(read("paired6/limits.csv","d371c87380b73672e09807c890df3501b0c553e37109b890c4e4ad4a4b98feed").trim().split("\n").map(line=>{
 const [site,date,jpl,py]=line.split(",");
 return [site+date,[+jpl,+py]];
}));
assert.equal(cross.size,2673);
const lengths=[1,2,3,5,7,10,14,21,30];
const score=()=>({days:0,changed:0,exact:0,within:0,exactLost:0,lost:0,outside60:0,peakSeconds:0});
function add(s,r,delta){
 const err=Math.abs(r.error-delta);
 s.days++;
 s.changed+=+(delta!==0);
 s.exact+=+(err===0);
 s.within+=+(err<=1);
 s.exactLost+=+(err!==0&&r.error===0);
 s.lost+=+(err>1&&Math.abs(r.error)<=1);
 {
  const gap=Math.max(...r.physical.map(t=>Math.abs(t-r.base-delta)*60));
  s.outside60+=+(gap>60);
  s.peakSeconds=Math.max(s.peakSeconds,Math.round(1000*gap)/1000);
 }
}
function series(records,reset=false){
 const cache=new Map();
 return records.sort((a,b)=>a.date.localeCompare(b.date)).map(({site,date,west,t,b,local})=>{
  const [latitude,longitude,timezone,madhab]=sites[site];
  const e=calculatePrayerEvents({latitude,longitude,timezone,madhab,date,method:"isna"}).fajr;
  const day=Date.parse(date)/86400000,base=e.utcMinute-day*1440;
  const offset=base-parseInt(e.time)*60-Number(e.time.slice(-2));
  assert.equal(e.dayOffset,0);
  if(west!==undefined)assert.equal(offset,west);
  if(b)assert.equal(base,b[0]);
  const key=site+day;
  assert.ok(!cache.has(key));
  const history=[];
  for(let n=1;n<=30;n++){
   const prev=cache.get(site+(day-n));
   if(!prev||(reset&&prev.offset!==offset))break;
   history.push(prev.error);
  }
  const changes={};
  for(const n of lengths)changes[n]=priorFajrShift(history,n);
  const crossing=60*new SolarTime(new Date(date),{latitude,longitude}).hourAngle(-15,false);
  assert.ok(Math.abs(crossing-base)<=0.5);
  const localShift=Math.min(Math.floor(crossing+55/60),Math.max(Math.ceil(crossing-55/60),base+changes[5]))-base;
  const error=(local===undefined?t[0]:local+offset)-base;
  assert.ok(Number.isInteger(error));
  cache.set(key,{offset,error});
  return {site,date,year:date.slice(0,4),base,error,changes,localShift,physical:cross.get(site+date)};
 });
}
const sample=series(rows);
assert.ok(sample.every(r=>r.physical));
function summarize(records,n,clip=false){
 const result=score();
 for(const r of records){
  let shift=n==="local"?r.localShift:n?r.changes[n]:0;
  if(clip){
   const min=Math.ceil(Math.max(...r.physical)-1),max=Math.floor(Math.min(...r.physical)+1);
   assert.ok(min<=r.base&&r.base<=max);
   shift=Math.min(max,Math.max(min,r.base+shift))-r.base;
  }
  add(result,r,shift);
 }
 return result;
}
const grid=records=>Object.fromEntries([0,...lengths].map(n=>[n,summarize(records,n)]));
function choose(train){
 const scores=grid(train);
 return [0,...lengths].filter(n=>!scores[n].exactLost&&!scores[n].lost)
  .sort((a,b)=>scores[b].within-scores[a].within||scores[a].changed-scores[b].changed)[0];
}
const groups={};
for(const name of new Set(sample.map(r=>r.site+r.year))){
 const test=sample.filter(r=>r.site+r.year===name),{site,year}=test[0];
 const otherSite=choose(sample.filter(r=>r.site!==site));
 const otherYear=choose(sample.filter(r=>r.year!==year));
 const earlier=choose(sample.filter(r=>r.year<year));
 groups[name]={otherSite,otherYear,earlier,forward:summarize(test,earlier),local:summarize(test,"local"),base:summarize(test,0),five:summarize(test,5),guarded:summarize(test,5,true),
  siteTest:summarize(test,otherSite),yearTest:summarize(test,otherYear)};
}
// Additional sheets do not confirm the same location and angles. Never mix them into training.
const extra=[];
for(const m of JSON.parse(read("prior10/austin25.json","d02f07e5b3c2f8618c3c5b9f93b469a5ec8c30bbf50e829a4e958d520ccbe72a"))){
 if(!m.printed)for(const [date,t] of m.rows)extra.push({site:"austin",date,local:t[0]});
}
for(const [name,hash] of [["ramadan","d5b4ff6dbd78d7df59063d51ee4273650ae49f77084bd9bd43e1358ff8448bc8"],["december","9f1943eb5bec694f64f410e2e4d2c7a0c00b89618107178ce3849635e28b5c51"]]){
 for(const [date,west,t] of JSON.parse(read("isna2/"+name+".json",hash)).rows)
  extra.push({site:"austin",date,west,local:t[0]});
}
for(const line of read("prior10/extra.csv","0a2ef74b8084d7203137b289365b313c66bc91e96f0be8c211ae38aa306a71fe").trim().split("\n")){
 const [site,date,jpl,py]=line.split(",");
 assert.ok(!cross.has(site+date));
 cross.set(site+date,[+jpl,+py]);
}
const control=series(extra);
assert.equal(control.length,251);
assert.ok(control.every(r=>r.physical));
const output={groups,reset:summarize(series(rows,true),5),local:summarize(sample,"local"),grid:grid(sample),guarded:summarize(sample,5,true),control:grid(control),controlLocal:summarize(control,"local")};
writeFileSync(new URL("../site/calendar/review/isna-prior.json",import.meta.url),JSON.stringify(output)+"\n");
console.table(output.grid);
console.table(Object.entries(groups).map(([name,g])=>[name,g.otherSite,g.otherYear,g.base.within,g.five.within,g.guarded.within,g.siteTest.within,g.yearTest.within]));
console.log(output.guarded,output.control[0],output.control[5]);
