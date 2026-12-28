// No prior clocks in either model. Clock conversions come from the separate review.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {inspectDiyanetDawn,inspectDiyanetIsha,calculateDiyanetEstimate} from "../dist/index.js";
import {experimentalMinutes} from "../dist/turkey.js";
const review=new URL("../site/calendar/review/",import.meta.url);
const json=p=>JSON.parse(readFileSync(p));
const read=name=>json(new URL(name+".json",review));
const points=new Map(json(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const archive=json(process.argv[2]);
const siteMap=new Map(read("asia-oceania-solar").map(s=>[s.id,s]));
const verified=read("verified-clocks").sites;
const revised=new Set(read("annual-clock-refresh").sites.map(s=>s.id));
const counter=()=>({days:0,crossing:0,absent:0,uncertain:0,unpaired:0,exact:0,within:0,following:0,
 calendar:0,swapGain:0,swapLoss:0});
const groups={AS:[counter(),counter()],OC:[counter(),counter()]};
const residuals=[],seen=new Set();
const diff=(a,b)=>(a-b+2160)%1440-720;
const minute=s=>Number(s.slice(0,2))*60+Number(s.slice(3,5));
for(const line of readFileSync(process.argv[3],"utf8").trim().split("\n")){
 const [id,date,...physical]=line.split(",");
 assert.equal(physical.length,2);
 assert.ok(!seen.has(id+date));seen.add(id+date);
 const r=archive[id],rows=revised.has(id)?r.current:r.old;
 const day=Date.parse(date)/86400000;
 const row=rows[day-Date.UTC(2027,0,1)/86400000];
 assert.equal(row[0],date);
 const shift=verified.find(s=>s.id===id)?.periods.find(p=>date>=p.start&&date<=p.end)?.shift??0;
 const p=points.get(id),site=siteMap.get(id);
 const opts={...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"moving-sun-first"};
 const base=calculateDiyanetEstimate(opts);
 for(const [i,fn] of [inspectDiyanetDawn,inspectDiyanetIsha].entries()){
  const key=i?"isha":"fajr",stat=groups[site.region][i],result=fn(opts);
  const {solar,status,estimate}=result;
  if(i)assert.equal(result.angle,site.angle);
  assert.deepEqual(estimate,base[key]);
  stat.days++;stat[status]++;
  const target=minute(row[i?6:1])-shift;
  const before=diff(minute(estimate.time),target);
  const after=solar?diff(minute(solar.time),target):null;
  stat.calendar+=+(Math.abs(before)<=1);
  if(solar){
   if(solar.dayOffset===1)stat.following++;
   stat.swapGain+=+(Math.abs(before)>1&&Math.abs(after)<=1);
   stat.swapLoss+=+(Math.abs(before)<=1&&Math.abs(after)>1);
  }
  if(physical[i]===""||!solar){
   stat.unpaired+=+((physical[i]==="")!==!solar);
  }else{
   const gap=solar.utcMinute-day*1440-Math.round(Number(physical[i]));
   stat.exact+=+(gap===0);stat.within+=+(Math.abs(gap)<=1);
  }
  if(Math.abs(before)>1&&!["AP9XQ","SXHWY"].includes(id)){
   const raw=experimentalMinutes(day,p.latitude,p.longitude,false,site.angle===16?"solar-16":"solar-17")[i?5:0];
   residuals.push({id,date,key,angle:i?site.angle:18,before,after,status,shift,
     modelMinusSolar:solar?estimate.utcMinute-solar.utcMinute:null,adjusted:raw!==estimate.utcMinute});
  }
 }
}
assert.equal(seen.size,99280);
assert.equal(residuals.length,22);
for(const [code,stats] of Object.entries(groups))for(const [i,s] of stats.entries()){
 assert.equal(s.calendar,read("combined-transition").groups[code].direct[i?5:0][1]);
}
console.log(groups);
writeFileSync(new URL("twilight-inspection.json",review),JSON.stringify({groups,residuals},null,2)+"\n");
