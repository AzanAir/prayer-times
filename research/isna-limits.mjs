// Fixed points and independent crossings. The feasibility bound is not a forecast.
import assert from "node:assert/strict";
import {readFileSync as read, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const file=name=>read(process.argv[2]+"/"+name,"utf8");
const sha=s=>createHash("sha256").update(s).digest("hex");
const prior=file("king4/samples.json"),additional=file("isna6/inputs.json");
assert.equal(sha(prior),"a8b5b63ef856bc180a151ec95cf1404da0415afcdaa32bbfbf4261f1b21c8037");
assert.equal(sha(additional),"f655c5cc4818f409b674918e53c4ba4d8c650a1f47a624838d5a6f96ed9778fd");
const {sites,rows,keys}=JSON.parse(prior);
const cleveland=JSON.parse(additional);
sites.cleveland=[...cleveland.points[0],"America/New_York","standard"];
for(const [date,west,clocks] of cleveland.rows)rows.push({site:"cleveland",date,west,t:clocks.map(v=>v+west)});
const physical=new Map(file("paired6/limits.csv").trim().split("\n").map(line=>{
 const [site,date,jpl,py]=line.split(",");
 return [site+date,[+jpl,+py]];
}));
const distances=new Map();
const out={hash:sha(additional),sources:cleveland.sources.map(([month,,url])=>({month,url})),catalog:keys.map(()=>[0,0,0,0]),groups:{},events:keys.map(()=>[0,0,0,0])};
for(const [site,[latitude,longitude,timezone,madhab]] of Object.entries(sites)){
 const history=new Map();
 const series=rows.filter(r=>r.site===site).sort((a,b)=>a.date.localeCompare(b.date));
 for(const {date,t,b,west} of series){
  const day=Date.parse(date)/86400000;
  assert.ok(!history.has(day));
  const e=calculatePrayerEvents({date,latitude,longitude,timezone,madhab,method:"isna"});
  const calculated=keys.map(k=>e[k].utcMinute-day*1440);
  if(b)assert.deepEqual(calculated,b);
  if(site==="cleveland"){
   const [lat,lon]=cleveland.points[1];
   const city=calculatePrayerEvents({date,latitude:lat,longitude:lon,timezone,madhab,method:"isna"});
   calculated.forEach((v,i)=>{
   const other=city[keys[i]].utcMinute-day*1440;
   for(let j=0;j<=3;j++)out.catalog[i][j]+=+(Math.abs(t[i]-other)<=j);
   assert.equal(e[keys[i]].dayOffset,0);
   assert.equal(v-west,parseInt(e[keys[i]].time)*60+Number(e[keys[i]].time.slice(-2)));
   for(let j=0;j<=3;j++)out.events[i][j]+=+(Math.abs(t[i]-v)<=j);
   });
  }
  const base=calculated[0],target=t[0];
  const [jpl,py]=physical.get(site+date);
  const lo=Math.ceil(Math.max(jpl,py)-1),hi=Math.floor(Math.min(jpl,py)+1);
  assert.ok(lo<=base&&base<=hi&&Number.isInteger(target));
  const id=site+date.slice(0,4);
  // For a printed match, the only eligible integer minutes are target ±1
  // and target itself. Minimize the worst distance to the two crossings.
  const seconds=Math.min(...[-1,0,1].map(delta=>
    60*Math.max(Math.abs(target+delta-jpl),Math.abs(target+delta-py))));
  if(!distances.has(id))distances.set(id,[]);
  distances.get(id).push(seconds);
  const group=out.groups[id]??={days:0,possible:0,tooEarly:0,tooLate:0,peak:0,disagreement:0,models:{}};
  const s=new SolarTime(new Date(date),{latitude,longitude});
  const mirror=Math.ceil(60*(2*s.transit-s.hourAngle(-15,true)));
  const bounded=Math.min(hi,Math.max(lo,mirror));
  // Require a full preceding week, unchanged UTC offset and no losses on
  // those seven days. The provider's current-day clocks never select a model.
  const week=Array.from({length:7},(_,i)=>history.get(day-1-i));
  const enabled=week.every(r=>r&&r.west===west&&r.bounded<=1)&&week.some(r=>r.base>1);
  const selected=enabled?bounded:base;
  history.set(day,{west,base:Math.abs(base-target),bounded:Math.abs(bounded-target)});
  group.days++;
  group.tooEarly+=+(target+1<lo);group.tooLate+=+(target-1>hi);
  group.possible+=+(target+1>=lo&&target-1<=hi);
  group.peak=Math.max(group.peak,...[py,jpl].map(v=>Math.round(Math.abs(base-v)*60000)/1000));
  group.disagreement=Math.max(group.disagreement,Math.round(Math.abs(py-jpl)*60000)/1000);
  for(const [name,value] of Object.entries({base,bounded,selected})){
   const r=group.models[name]??={hits:[0,0,0,0],loss:0,gain:0,exactLoss:0};
   const diff=Math.abs(value-target),old=Math.abs(base-target);
   for(let j=0;j<4;j++)r.hits[j]+=+(diff<=j);
   r.loss+=+(diff>1&&old<=1);r.gain+=+(diff<=1&&old>1);r.exactLoss+=+(diff>0&&old===0);
  }
 }
}
for(const [id,g] of Object.entries(out.groups)){
 const sorted=distances.get(id).sort((a,b)=>a-b);
 assert.equal(sorted.filter(v=>v<=60).length,g.possible);
 g.thresholds=[90,95,99,100].map(percent=>{
  const required=Math.ceil(percent*g.days/100);
  return {percent,required,forcedBeyond60:Math.max(0,required-g.possible),
   minRadiusMs:Math.ceil(sorted[required-1]*1000)};
 });
 assert.equal(g.possible+g.tooEarly+g.tooLate,g.days);
 console.log(id,g.days,g.possible,g.tooEarly,g.tooLate,...Object.values(g.models).map(d=>[d.hits[1],d.loss,d.exactLoss].join("/")));
}
if(process.argv[3]==="--save"){
 assert.equal(cleveland.rows.length,365);
 assert.equal(physical.size,rows.length);
 writeFileSync(new URL("../site/calendar/review/isna-limits.json",import.meta.url),JSON.stringify(out)+"\n");
}
