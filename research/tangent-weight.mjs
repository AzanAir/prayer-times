// Offline sensitivity analysis. No previous calendar rows are inputs to the model.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {solar} from "./summer-trial.mjs";
import {risingDawn} from "../dist/dawn-crossing.js";
import {calculateDiyanetEstimate} from "../dist/index.js";
const json=p=>JSON.parse(readFileSync(p));
const review=new URL("../site/calendar/review/",import.meta.url);
const archive=json(process.argv[2]);
const catalog=json(new URL("../../location-catalog/locations.json",import.meta.url));
const corrections=json(new URL("verified-clocks.json",review)).sites;
const refreshed=new Set(json(new URL("annual-clock-refresh.json",review)).sites.map(s=>s.id));
const year=2027,start=Date.UTC(year,0,1)/86400000;
function predict({raw,first,last,rise,set,midnight,delay},w,slot){
  const dawn=midnight+w*delay;
  const divisor=48*(1440+rise-set)/(1440+dawn-set);
  const sequence=raw.map(r=>r.times[slot]);
  for(let i=first;i<=last;i++){
   const [,riseTime,noon]=raw[i].times;
   const r=Math.max(riseTime,noon-570),s=Math.min(raw[i].times[4],noon+570);
   const unit=(1440+r-s)/divisor;
   sequence[i]=slot===0?r-18*unit:s+16*unit;
  }
  const direction=slot===0?1:-1;
  for(const sign of [-1,1]){
   const edge=sign===1?last:first;
   let end=edge;
   while(raw[end]&&!(direction*(raw[end].times[slot]-sequence[edge])>=20))end+=sign;
   assert.ok(raw[end]);
   const span=Math.abs(end-edge)-1;
   for(let i=1;i<=span;i++)sequence[edge+i*sign]=sequence[edge]+direction*20*i/span;
  }
  return sequence.map(t=>Math.round(t));
 }

const results=[],grids=[];
for(const p of catalog){
 const {id,latitude:lat,longitude:lon}=p;
 if(!archive[id]||lat<48||lat>=60)continue;
 const raw=Array.from({length:365},(_,i)=>solar(start+i,lat,lon,16));
 const first=raw.findIndex(r=>!Number.isFinite(r.times[0]));
 if(first<=1||(18-raw[first].depth)*3600>8.8*Math.cos(Math.PI/10))continue;
 const physical=risingDawn(start+first,lat,lon);
 if(physical.status!=="crossing")continue;
 assert.equal(p.timezone,"Asia/Hovd");
 const rows=refreshed.has(id)?archive[id].current:archive[id].old;
 const periods=corrections.find(c=>c.id===id)?.periods??[];
 assert.equal(rows.length,365);
 const last=raw.findLastIndex(r=>!Number.isFinite(r.times[0]));
 const [,rise,noon,,set]=raw[first].times;
 const midnight=noon-725,delay=physical.crossing-(start+first)*1440-midnight;
 const geometry={raw,first,last,rise,set,midnight,delay};
 const linked=json(new URL("twilight-week.json",review)).sources[id];
 assert.equal(linked.identical,2190);
 assert.equal(linked.days,365);
 if(id==="Z9DYF")assert.equal(archive[id].url,linked.url);
 assert.deepEqual(periods,id==="Z9DYF"?[{start:"2027-01-01",end:"2027-12-31",shift:60}]:[]);
 const model=rows.map(([date],i)=>{
  assert.equal(date,new Date((start+i)*86400000).toISOString().slice(0,10));
  return calculateDiyanetEstimate({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"moving-sun-first"});
 });
 const score=(weight,slot)=>{
  const predicted=predict(geometry,weight,slot).map(t=>t+420),event=slot===0?"fajr":"isha";
  const stats={exact:0,within:0,exactGain:0,exactLoss:0,gain:0,loss:0};
  for(const [i,row] of rows.entries()){
   const [h,m]=row[slot+1].split(":").map(Number);
   const shift=periods.find(v=>row[0]>=v.start&&row[0]<=v.end)?.shift??0;
   const target=h*60+m-shift;
   const initial=model[i][event].utcMinute-(start+i)*1440+420;
   if(weight===2/3)assert.equal(predicted[i],initial,id+" "+row[0]+" "+event);
   const gap=x=>Math.abs((x-target+2160)%1440-720);
   const a=gap(initial),b=gap(predicted[i]);
   stats.exact+=+(b===0);stats.within+=+(b<=1);
   stats.exactGain+=+(a>0&&b===0);stats.exactLoss+=+(a===0&&b>0);
   stats.gain+=+(a>1&&b<=1);stats.loss+=+(a<=1&&b>1);
  }
  return stats;
 };
 const run=w=>({weight:w,fajr:score(w,0),isha:score(w,5)});
 const candidates=[0,0.5,0.6,2/3,Math.SQRT1_2,1].map(run);
 const grid=Array.from({length:1001},(_,i)=>run(i/1000));
 grids.push(grid);
 const perfect=grid.filter(r=>r.fajr.within===365&&r.isha.within===365);
 const ranges=[];
 for(const r of perfect){
  const n=Math.round(1000*r.weight);
  if(ranges.at(-1)?.[1]===n-1)ranges.at(-1)[1]=n;
  else ranges.push([n,n]);
 }
 results.push({id,first:rows[first][0],last:rows[last][0],delayMinutes:delay,candidates,
  perfectRangesPerThousand:ranges,perfectCount:perfect.length,
  minimumExactLoss:perfect.length?Math.min(...perfect.map(r=>r.fajr.exactLoss+r.isha.exactLoss)):null});
}
assert.deepEqual(results.map(r=>r.id).sort(),["5QKY5","Z9DYF"]);
const counts=r=>[r.fajr.within+r.isha.within,r.fajr.exact+r.isha.exact,r.fajr.exactLoss+r.isha.exactLoss];
const shared=grids[0].flatMap((r,i)=>{
 const a=counts(r),b=counts(grids[1][i]);
 return a[0]+b[0]===1460?[{perThousand:i,exact:a[1]+b[1],exactLoss:a[2]+b[2]}]:[];
});
const holdout=grids.map((g,j)=>{
 const best=Math.max(...g.map(r=>counts(r)[1]));
 const tied=g.flatMap((r,i)=>counts(r)[1]===best?[i]:[]);
 const other=tied.map(i=>counts(grids[1-j][i])[0]);
 return {fit:results[j].id,test:results[1-j].id,bestExact:best,ties:tied.length,
  events:["fajr","isha"].map(key=>{
   const hits=tied.map(i=>grids[1-j][i][key].within);
   return {key,min:Math.min(...hits),max:Math.max(...hits)};
  }),minWithin:Math.min(...other),maxWithin:Math.max(...other),outOf:730};
});
// Inspect the impact of the round-number 0.6 candidate on all tangent years.
// Unobserved sites never contribute to the calendar scores.
const screen={catalog:catalog.length,years:[2025,2036],weight:0.6,sites:[],days:0};
for(let y=2025;y<=2036;y++){
 const base=Date.UTC(y,0,1)/86400000,length=Date.UTC(y+1,0,1)/86400000-base;
 for(const p of catalog){
  const {latitude:lat,longitude:lon,id}=p;
  if(lat<48||lat>=60)continue;
  let first=1;
  while(first<185&&solar(base+first,lat,lon,16).depth>=18)first++;
  if(first===185||(18-solar(base+first,lat,lon,16).depth)*3600>8.8*Math.cos(Math.PI/10))continue;
  const physical=risingDawn(base+first,lat,lon);
  if(physical.status!=="crossing")continue;
  const raw=Array.from({length},(_,i)=>solar(base+i,lat,lon,16));
  const last=raw.findLastIndex(r=>!Number.isFinite(r.times[0]));
  const [,rise,noon,,set]=raw[first].times, midnight=noon-725;
  const delay=physical.crossing-(base+first)*1440-midnight;
  const geometry={raw,first,last,rise,set,midnight,delay};
  const trial=[0,5].map(k=>predict(geometry,screen.weight,k));
  const original=[0,5].map(k=>predict(geometry,2/3,k));
  const row={id,year:y,changed:[0,0],max:[0,0],observed:y===2027&&results.some(r=>r.id===id)};
  for(let i=0;i<length;i++){
   const date=new Date((base+i)*86400000).toISOString().slice(0,10);
   const v=calculateDiyanetEstimate({...p,date,diyanetProfile:"world",polar:"seasonal",diyanetDawnTransition:"moving-sun-first"});
   for(const [j,key] of ["fajr","isha"].entries()){
    assert.equal(v[key].utcMinute,(base+i)*1440+original[j][i],id+" "+date);
    const change=Math.abs(trial[j][i]-original[j][i]);
    row.changed[j]+=+(change>0);
    row.max[j]=Math.max(row.max[j],change);
   }
   assert.ok(trial[0][i]+(base+i)*1440<v.sunrise.utcMinute&&trial[1][i]+(base+i)*1440>v.maghrib.utcMinute);
   if(i)assert.ok(trial[0][i]+1440>trial[1][i-1]);
  }
  screen.days+=length;screen.sites.push(row);
 }
}
assert.equal(screen.sites.length,json(new URL("moving-screen.json",review)).counts.tangent);
console.log(holdout,screen.days,screen.sites.length);
writeFileSync(new URL("tangent-weight.json",review),JSON.stringify({year,results,shared,holdout,screen},null,2)+"\n");
