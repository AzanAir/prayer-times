// Fixed 2025 interval transfer plus independent pressure-free PyEphem diagnostics.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateLondonTimetableTrial} from "../dist/index.js";
const hashes={};
const read=name=>{
 const data=readFileSync("test-data/private/"+name);
 hashes[name.split("/").pop()]=createHash("sha256").update(data).digest("hex");
 return data.toString("utf8");
};
const target=read("0.5.0/mwl/Southall%20UB2%205NS.csv").trim().split(/\r?\n/).slice(1);
const series=JSON.parse(read("swarm/years47/london.json"));
const previous=JSON.parse(read("swarm/london54/rows.json")).somers.slice(-31);
const independent=JSON.parse(read("swarm/southall59/solar.json"));
const unavailable=[2025,2027].map(year=>{
 const page=read("swarm/southall59/"+year+"-12.html");
 assert.match(page,/Awaiting Database Initialisation/);
 assert.doesNotMatch(page,/<tr\b/i);
 return year;
});
assert.equal(target.length,31);
const keys=["fajr","sunrise","dhuhr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0,0]);
const methods=["mwl","solarSouthall","solarCharing","transfer","london"];
const rows=methods.map(id=>({id,hits:empty(),loss:empty(),gain:empty(),delta:keys.map(()=>[Infinity,-Infinity])}));
const intervals=Object.fromEntries([2025,2027,2028,2029,2030,2031,2032].map(y=>[y,[0,0]]));
const minute=s=>parseInt(s)*60+Number(s.slice(-2));
const clocks=e=>keys.map(k=>minute(e[k].time)+1440*e[k].dayOffset);
const hash=createHash("sha256");
const angles={fajrAngle:[],ishaAngle:[]};
const expand=(pair,value)=>[Math.min(value,pair[0]),Math.max(value,pair[1])];
const intervalRange=[[Infinity,-Infinity],[Infinity,-Infinity]];
const direct=s=>[s.dawn,s.rise,s.transit,s.sunset,s.night].map(Math.round);
const maxPhysicalGap=keys.map(()=>0);
for(const [i,line] of target.entries()){
 const [date,f,r,d,,m,n,shift]=line.split(",");
 assert.equal(date,"2026-12-"+String(i+1).padStart(2,"0"));
 assert.equal(shift,"0");
 const ref=[f,r,d,m,n].map(minute);
 const intervalsHere=[ref[1]-ref[0],ref[4]-ref[3]];
 intervalsHere.forEach((v,j)=>intervalRange[j]=expand(intervalRange[j],v));
 for(const [year,matched] of Object.entries(intervals)){
  const [stamp,fajr,rise,,,,sunset,night]=(year==="2025"?previous:series["lupt"+year].slice(-31))[i];
  assert.equal(stamp,year+date.slice(4));
  for(const [j,gap] of [rise-fajr,night-sunset].entries())matched[j]+=+(gap===intervalsHere[j]);
 }
 const {southall,charing}=independent[date];
 for(const key of Object.keys(angles))angles[key].push(southall[key]);
 const base=clocks(calculatePrayerEvents({date,method:"mwl",latitude:51.497428,longitude:-0.399292,timezone:"Europe/London"}));
 const local=clocks(calculateLondonTimetableTrial({date}));
 hash.update(JSON.stringify([date,base,local]));
 const [,fajr,rise,,,,sunset,night]=previous[i];
 const sunrise=Math.round(charing.rise)-3,maghrib=Math.round(charing.sunset)+3;
 const model=[sunrise-(rise-fajr),sunrise,Math.round(charing.transit)+5,maghrib,maghrib+(night-sunset)];
 const solar=direct(southall);
 for(const [j,v] of solar.entries())maxPhysicalGap[j]=Math.max(maxPhysicalGap[j],Math.abs(v-base[j]));
 for(const [idx,pred] of [base,solar,direct(charing),model,local].entries()){
  const row=rows[idx];
  for(const [j,v] of pred.entries()){
   row.delta[j]=expand(row.delta[j],v-ref[j]);
   for(let t=0;t<=3;t++){
    const a=Math.abs(base[j]-ref[j])<=t,b=Math.abs(v-ref[j])<=t;
    row.hits[j][t]+=+b; row.loss[j][t]+=+(a&&!b); row.gain[j][t]+=+(!a&&b);
   }
  }
 }
}
const angleRange=Object.fromEntries(Object.entries(angles).map(([k,a])=>[k,[Math.min(...a),Math.max(...a)]]));
const report={keys,hashes,unavailable,days:target.length,intervals,intervalRange,angleRange,maxPhysicalGap,predictions:hash.digest("hex"),rows};
writeFileSync("site/calendar/review/southall59.json",JSON.stringify(report,null,2)+"\n");
console.log({intervals,intervalRange,angleRange,maxPhysicalGap});
for(const r of rows)console.log(r.id,r.hits,r.delta);
