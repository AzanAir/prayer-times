// Merge the indexed ministry readings by civil date and event. Do not mix in other publishers.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
import first from "../site/calendar/review/jordan57.json" with {type:"json"};
import january from "../site/calendar/review/jordan60.json" with {type:"json"};
import march from "../site/calendar/review/amman62.json" with {type:"json"};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const pins={...first.digests,...january.digests,...march.digests};
const hash=b=>createHash("sha256").update(b).digest("hex");
const files={},data=new Map(),ambiguous=[];
function read(path){
 const b=readFileSync("test-data/private/"+path);
 assert.equal(hash(b),pins[path.split("/").at(-1)],path);
 files[path]=hash(b);
 return b.toString().trim();
}
function minute(s){
 assert.match(s,/^([01]?\d|2[0-3]):[0-5]\d$/);
 return parseInt(s)*60+Number(s.slice(-2));
}
function add(date,v){
 assert.equal(new Date(date).toISOString().slice(0,10),date);
 if(data.has(date)){
  const old=data.get(date);
  for(const [i,t] of v.entries())if(t!=null)assert.equal(t,old[i],date);
 }else data.set(date,v);
}
const onlyRise=(date,v)=>add(date,keys.map(k=>k==="sunrise"?v:null));
for(const file of ["0.5.0/additional/jordan/amman-zarqa","swarm/sources45/may","swarm/years47/jo25","swarm/jordan48/spring","swarm/jordan48/june-july","swarm/jordan52/paired","swarm/jordan57/march","0.5.0/jordan/D4TZU"]){
 for(const line of read(file+".csv").split(/\r?\n/)){
  const [date,...cells]=line.split(",");
  if(date==="date")continue;
  if(["2026-06-20","2026-06-26"].includes(date)){ambiguous.push(date);continue;}
  if(cells.length===7)assert.match(cells.pop(),/^\d+$/);
  assert.equal(cells.length,6);
  add(date,cells.map(minute));
 }
}
assert.deepEqual([...data.keys()].sort(),first.dates);
for(const year of [25,26])for(const line of read("swarm/jordan60/jan"+year+".csv").split(/\r?\n/)){
 const [date,t]=line.split(",");
 if(!january.dates.includes(date)){assert.equal(date,"2026-01-20");ambiguous.push(date);continue;}
 onlyRise(date,minute(t));
}
for(const [date,v] of Object.entries(JSON.parse(read("swarm/amman62/visual.json")).index))onlyRise(date,v);
const dates=[...data.keys()].sort();
const empty=()=>[0,0,0,0];
const rows=[],misses=[];
const forecasts=dates.map(date=>{
 const values=e=>keys.map(k=>minute(e[k].time)+1440*e[k].dayOffset);
 const base=values(calculatePrayerEvents({...first.station,date}));
 const trial=values(calculateAmmanTimetableTrial({date}));
 return {date,base,trial};
});
for(const year of ["2025","2026","all"]){
 const events=keys.map((key,i)=>{
  const s={key,n:0,base:empty(),trial:empty(),lost:empty(),worse:0};
  for(const {date,base,trial} of forecasts){
   const ref=data.get(date)[i];
   if(ref==null||year!=="all"&&!date.startsWith(year))continue;
   const a=Math.abs(base[i]-ref),b=Math.abs(trial[i]-ref);
   s.n++;s.worse+=+(b>a);
   for(let j=0;j<=3;j++){
    s.base[j]+=+(a<=j);s.trial[j]+=+(b<=j);s.lost[j]+=+(a<=j&&b>j);
   }
   if(year==="all"&&b>3)misses.push({date,key,base:base[i]-ref,trial:trial[i]-ref});
  }
  return s;
 });
 rows.push({year,events});
 console.log(year,events.map(s=>[s.n,s.base[3],s.trial[3],s.worse,s.lost[0]].join("/")).join(" "));
}
console.log(misses.map(r=>r.date+" "+r.key+" "+r.trial));
pins["records.json"]="79d1e15f8eef7b65cd7ee45db1ec8134ce89c057d4f0720176a7bbf18c1286d9";
const iftaa=JSON.parse(read("swarm/jordan75/records.json"));
const external=keys.map(key=>({key,n:0,base:empty(),trial:empty(),overlap:0,same:0}));
const urls={};
for(const {date,clocks,labels,url} of iftaa){
 assert.equal(new URL(url).hostname.replace(/^www\./,""),"aliftaa.jo");
 assert.ok(!urls[date]);
 urls[date]=url;
 assert.deepEqual(labels,["الفجر","الشروق","الظهر","العصر","المغرب","العشاء"].slice(0,clocks.length));
 const values=clocks.map((v,i)=>minute(v)+(i>2?720:0));
 assert.ok(values.every((v,i)=>v<1440&&(!i||v>values[i-1])));
 const a=calculatePrayerEvents({...first.station,date});
 const b=calculateAmmanTimetableTrial({date});
 for(const [j,ref] of values.entries()){
  const s=external[j];
  s.n++;
  if(data.get(date)?.[j]!=null){s.overlap++;s.same+=+(ref===data.get(date)[j]);}
  for(let k=0;k<4;k++){
   s.base[k]+=+(Math.abs(minute(a[s.key].time)-ref)<=k);
   s.trial[k]+=+(Math.abs(minute(b[s.key].time)-ref)<=k);
  }
 }
}
console.table(external.map(r=>[r.key,r.n,r.overlap,r.same,...r.trial]));
pins["paper.csv"]="a830e8fc66a4baab5ef24299c5359da7a492049d7fc79cd3e798512b185b5279";
const paper=read("swarm/amman75/paper.csv").split("\n").map(line=>{
 const [date,...fields]=line.split(",");
 const issue=fields.pop(),values=fields.map(minute);
 assert.equal(values.length,6);
 assert.ok(values.every((v,i)=>!i||v>values[i-1]));
 const {trial}=forecasts.find(r=>r.date===date);
 const delta=ref=>values.map((v,i)=>ref[i]-v);
 const pdf=readFileSync("test-data/private/swarm/"+(date==="2026-05-15"?"amman68":"amman75")+"/"+date+".pdf");
 const url="https://legacy.alghad.com/static/newspaper/"+date.slice(0,4)+"/"+date.slice(0,7)+"/"+date+".pdf#page=1";
 return {date,issue,url,sha256:hash(pdf),trial:delta(trial),ministry:delta(data.get(date))};
});
assert.deepEqual(paper.map(r=>r.date),misses.filter(r=>r.key==="maghrib").map(r=>r.date).sort());
console.log(paper.map(r=>[r.date,r.trial.join("/"),r.ministry.join("/")]));
const archive=new Map(paper.map(r=>[r.date,r]));
for(const [folder,pin,issues] of [
 ["amman67","b85a3dab5333056ef6b7d8ef328cbaf8262188be6a9f13e85e3cb1d0a22fe1a8",[7660,7661,7662,7663,7677,7678]],
 ["amman68","86288bd498988e3cad57ae138c457218f2f1de02ec517a27beaccfff40b33fe6",[7364,7367,7789,7790]],
 ["amman76","01c162ac4801557c4ce15b8458edea70f00d877f2dd0b39d613f4f5aee59c4f9",null]
]){
 const file=issues?"alghad.csv":"paper.csv";
 pins[file]=pin;
 const lines=read("swarm/"+folder+"/"+file).split(/\r?\n/).slice(issues?1:0);
 for(const [j,line] of lines.entries()){
  const [date,...fields]=line.split(",");
  const issue=issues?String(issues[j]):fields.pop();
  assert.match(issue,/^\d{4}$/);
  if(!misses.some(r=>r.date===date))continue;
  const {trial}=forecasts.find(r=>r.date===date);
  const values=fields.map(minute);
  assert.equal(values.length,6);
  assert.ok(values.every((v,i)=>!i||v>values[i-1]));
  const delta=ref=>values.map((v,i)=>ref[i]==null?null:ref[i]-v);
  const pdf=readFileSync("test-data/private/swarm/"+folder+"/"+(folder==="amman67"?date.slice(-2):date)+".pdf");
  const url="https://legacy.alghad.com/static/newspaper/"+date.slice(0,4)+"/"+date.slice(0,7)+"/"+date+".pdf#page=1";
  const item={date,issue,url,sha256:hash(pdf),trial:delta(trial),ministry:delta(data.get(date))};
  if(archive.has(date))assert.deepEqual(item,archive.get(date));
  archive.set(date,item);
 }
}
const audit=misses.map(({date,key,trial})=>{
 const r=archive.get(date),i=keys.indexOf(key);
 assert.equal(r.trial[i]-r.ministry[i],trial);
 return {date,key,url:r.url,issue:r.issue,sha256:r.sha256,ministry:r.ministry[i],trial:r.trial[i]};
});
console.log(audit.map(r=>[r.date,r.key,r.ministry,r.trial]));
writeFileSync("site/calendar/review/amman75.json",JSON.stringify({files,dates,ambiguous,station:first.station,digest:hash(JSON.stringify(forecasts)),rows,misses,external,urls,paper,audit})+"\n");
