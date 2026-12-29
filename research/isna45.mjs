// Does the Austin rule transfer without a single previous timetable observation?
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents,estimateAustinPrintedFajr} from "../dist/index.js";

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
const older=JSON.parse(read("isna15/solar24.json","bc5ec1f1e80940c2e045532fc7c0e4c99d2236b41b096a4c7004d748fb3998c4"));
for(const sheet of older.filter(r=>r.printed)){
 for(const [date,t,solar,ephem] of sheet.rows)rows.push({site:"austin",date,local:t[0],localCross:[solar[0],ephem]});
}
const obs=rows.map(({date,site,west,t,local,localCross})=>{
 const [latitude,longitude,timezone,madhab]=sites[site];
 const point={latitude,longitude};
 const sun=new SolarTime(new Date(date),point);
 const event=calculatePrayerEvents({...point,date,timezone,madhab,method:"isna"}).fajr;
 const base=event.utcMinute-Date.parse(date)/60000;
 const offset=base-parseInt(event.time)*60-Number(event.time.slice(-2));
 if(west!==undefined)assert.equal(offset,west);
 const target=local===undefined?t[0]:local+offset;
 const refs=localCross?.map(x=>x+offset)??cross.get(site+date);
 const dawn=sun.hourAngle(-15,false)*60;
 const mirror=Math.round(60*(2*sun.transit-sun.hourAngle(-15,true)));
 assert.equal(Math.round(dawn),base);
 assert.ok(refs.every(x=>Math.abs(x-base)<1));
 const threshold=mirror>base?(base+1-dawn)*60:Infinity;
 if(site==="austin")assert.equal(estimateAustinPrintedFajr({date}).delayMinutes,+(threshold<=55));
 return {site,date,base,refs,threshold,error:target-base};
});
assert.equal(obs.length,2822);
assert.equal(new Set(obs.map(x=>x.site+x.date)).size,obs.length);
function measure(records,seconds){
 const score={hits:[0,0,0,0],loss:[0,0,0,0],peakSeconds:0,outside:0,changed:0};
 for(const {threshold,base,error,refs} of records){
  const shift=+(threshold<=seconds);
  score.changed+=shift;
  for(let n=0;n<4;n++){
   const hit=Math.abs(error-shift)<=n;
   score.hits[n]+=+hit;
   score.loss[n]+=+(!hit&&Math.abs(error)<=n);
  }
  const gap=60*Math.max(...refs.map(x=>Math.abs(base+shift-x)));
  score.peakSeconds=Math.max(score.peakSeconds,gap);
  score.outside+=+(gap>60);
 }
 score.peakSeconds=+score.peakSeconds.toFixed(3);
 return score;
}
const results={};
for(const site of ["austin","king","ocean","cleveland","london","icna","all"]){
 const r=obs.filter(x=>site==="all"||x.site===site);
 results[site]={n:r.length,raw:measure(r,0),standard:measure(r,55),full:measure(r,60)};
}
const thresholdRow=x=>({date:x.date,site:x.site,seconds:+x.threshold.toFixed(6)});
const ordered=obs.filter(x=>x.threshold<=60).sort((a,b)=>a.threshold-b.threshold);
const needed=ordered.filter(x=>x.site==="austin"&&x.error===2);
assert.equal(needed.length,9);
const firstLoss=thresholdRow(ordered.find(x=>x.error===0));
const lastAustin=thresholdRow(needed.at(-1));
const atAustin=measure(obs,needed.at(-1).threshold);
const firstLossSec=ordered.find(x=>x.error===0).threshold;
const beforeLoss=measure(obs,ordered.filter(x=>x.threshold<firstLossSec).at(-1)?.threshold??0);
const earliestGain=thresholdRow(ordered.find(x=>x.error===2));
const limits=[...Array(31)].map((_,i)=>({limit:i+30,...measure(obs.filter(r=>["austin","king"].includes(r.site)),i+30)}));
const physical=r=>60*Math.max(...r.refs.map(x=>Math.abs(x-r.base-1)));
const alternate=obs.filter(r=>Number.isFinite(r.threshold)&&physical(r)<=60).sort((a,b)=>physical(a)-physical(b));
const proof=r=>({site:r.site,date:r.date,seconds:+physical(r).toFixed(6)});
const dual={firstLoss:proof(alternate.find(r=>r.error===0)),earliestGain:proof(alternate.find(r=>r.error===2)),
 lastAustin:proof(alternate.filter(r=>r.site==="austin"&&r.error===2).at(-1))};
assert.equal(alternate.filter(r=>r.site==="austin"&&r.error===2).length,9);
assert.ok(dual.firstLoss.seconds<dual.earliestGain.seconds);
assert.ok(firstLoss.seconds<earliestGain.seconds);
assert.equal(beforeLoss.hits[1],results.all.raw.hits[1]);
const report={results,firstLoss,earliestGain,lastAustin,atAustin,beforeLoss,dual,limits};
writeFileSync(new URL("../site/calendar/review/isna45.json",import.meta.url),JSON.stringify(report,null,2)+"\n");
