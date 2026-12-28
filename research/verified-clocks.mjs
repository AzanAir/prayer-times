// Fixed 2027 reference-clock review. Never infer an offset from the event being scored.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {byCode} from "./continent-groups.mjs";
const dir=new URL("../site/calendar/review/",import.meta.url);
const read=p=>JSON.parse(readFileSync(p));
const records=read(process.argv[2]),offsets=read(process.argv[3]);
const points=new Map(read(new URL("../../location-catalog/locations.json",import.meta.url)).map(p=>[p.id,p]));
const annual=read(new URL("annual-clock-refresh.json",dir));
const baseline=read(new URL("tolerance.json",dir));
const jumps=read(new URL("clock-jumps.json",dir));
assert.equal(jumps.tzdb,"2026f");
assert.deepEqual(jumps.runtime,[]);
const places=read(new URL("places.json",dir)).filter(r=>r.method==="diyanet");
const western=new Set(["WNTUP","JBCXM","BXTUY","4N4AW","6C43T","R42R9","5NBYB","Z9DYF"]);
// These are two display conventions for the same instants. Keep the GE code.
const localPractice=new Set(["KS2K8","VR6ZV"]);
function rule(id,d){
 if(localPractice.has(id))return ["Europe/Moscow",180,60];
 if(western.has(id))return ["Asia/Hovd",420,60];
 if(id==="ET9YU")return ["Australia/Darwin",570,d<"2027-04-04"||d>="2027-10-03"?60:0];
 if(id==="AX9N8")return ["America/Winnipeg",-300,d<"2027-03-14"||d>="2027-11-07"?-60:0];
 if(id==="44QX8")return ["America/Havana",d<"2027-11-07"?-240:-300,d<"2027-03-14"?0:60];
 throw new Error(id);
}
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const gap=(a,b)=>(a-b+2160)%1440-720;
const scores=()=>keys.map(()=>[365,0,0,0,0]);
const sites=[],summary={};
for(const id of [...western,...localPractice,"ET9YU","AX9N8","44QX8"]){
 const {old,current,noon,url,num}=records[id],p=points.get(id),region=byCode[p.countryCode];
 const index=Object.keys(records).indexOf(id);
 assert.equal(places[index].name,p.city);
 const source=annual.sites.find(r=>r.id===id);
 const rows=source?current:old;
 const parallel=localPractice.has(id)?{zone:"Asia/Tbilisi",sameInstant:0,exact:0,within:0}:null;
 const raw=scores(),verified=scores(),periods=[];
 let days=0;
 assert.equal(rows.length,365);
 for(const [i,[date,...clocks]] of rows.entries()){
  assert.equal(date,new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
  const [zone,offset,shift]=rule(id,date);
  assert.equal(zone,p.timezone);
  assert.equal(offsets[zone][i],offset);
  assert.ok(Math.abs(minute(clocks[2])-noon[i]-shift)<=1,id+" "+date);
  const local=calculateDiyanetEstimate({...p,date,diyanetProfile:"world",polar:"seasonal"});
  if(parallel){
   assert.equal(p.countryCode,"GE");
   const other=calculateDiyanetEstimate({...p,timezone:parallel.zone,date,diyanetProfile:"world",polar:"seasonal"});
   const officialOffset=offsets[parallel.zone][i];
   assert.equal(officialOffset-offset,shift);
   keys.forEach((key,j)=>{
    assert.equal(other[key].utcMinute,local[key].utcMinute);
    assert.equal(other[key].dayOffset,0);
    assert.equal(local[key].dayOffset,0);
    const printedUTC=Date.parse(date)/60000+minute(clocks[j])-officialOffset;
    const delta=other[key].utcMinute-printedUTC;
    assert.equal(delta,minute(local[key].time)+shift-minute(clocks[j]));
    parallel.sameInstant++;
    parallel.exact+=+(delta===0);
    parallel.within+=+(Math.abs(delta)<=1);
   });
  }
  if(shift){
   days++;
   const prior=periods.at(-1);
   if(prior&&Date.parse(date)-Date.parse(prior.end)===86400000&&prior.shift===shift)prior.end=date;
   else periods.push({start:date,end:date,shift});
  }
  keys.forEach((k,j)=>{
   const delta=gap(minute(local[k].time),minute(clocks[j]));
   const adjusted=gap(delta+shift,0);
   // Independent evidence for the common shift must survive both horizon checks.
   if(j===1||j===4)assert.ok(Math.abs(adjusted)<=1,id+" "+date+" "+k);
   for(let n=0;n<4;n++){
    raw[j][n+1]+=+(Math.abs(delta)<=n);
    verified[j][n+1]+=+(Math.abs(adjusted)<=n);
   }
  });
 }
 assert.deepEqual(raw,source?.current??jumps.followup.find(r=>r.id===id).archive);
 sites.push({id,index,city:p.city,zone:p.timezone,country:p.countryCode,num,url,periods,days,raw,verified,...(parallel?{parallel}:{})});
 for(const code of ["world",region,p.countryCode,...(region==="NA"?["americas"]:[])]){
  const before=annual.summary[code]?.current??baseline.regions[code]??baseline.country[code];
  const entry=summary[code]??={days:0,raw:before,verified:structuredClone(before)};
  entry.days+=days;
  entry.verified.forEach((r,j)=>r.forEach((v,k)=>r[k]+=verified[j][k]-raw[j][k]));
 }
}
// Replace the original signed residuals only for refreshed or reviewed sites.
const hist=read(new URL("../diyanet.json",dir)).hist;
const updates=new Set([...annual.sites.map(s=>s.id),...sites.map(s=>s.id)]);
for(const id of updates){
 const r=records[id],p=points.get(id);
 const changed=sites.some(s=>s.id===id);
 const rows=annual.sites.some(s=>s.id===id)?r.current:r.old;
 for(const [i,[date,...clocks]] of rows.entries()){
  const local=calculateDiyanetEstimate({...p,date,diyanetProfile:"world",polar:"seasonal"});
  const shift=changed?rule(id,date)[2]:0;
  keys.forEach((key,j)=>{
   const value=minute(local[key].time);
   const before=gap(value,minute(r.old[i][j+1]));
   const after=gap(value,minute(clocks[j])-shift);
   assert.ok(hist[j][before]>0);
   if(--hist[j][before]===0)delete hist[j][before];
   hist[j][after]=(hist[j][after]??0)+1;
  });
 }
}
for(const [i,h] of hist.entries()){
 const counts=[Infinity,0,1,2,3].map(n=>Object.entries(h).reduce((a,[k,v])=>a+(Math.abs(k)<=n?v:0),0));
 assert.deepEqual(counts,summary.world.verified[i]);
}
writeFileSync(new URL("verified-hist.json",dir),JSON.stringify(hist)+"\n");
const csv=["scope,id,event,reference_clock_days,observations,raw_exact,raw_1,raw_2,raw_3,verified_exact,verified_1,verified_2,verified_3"];
for(const [scope,items] of [["groups",Object.entries(summary)],["sites",sites.map(r=>[r.id,r])]]){
 for(const [id,r] of items)keys.forEach((key,i)=>{
  assert.equal(r.raw[i][0],r.verified[i][0]);
  csv.push([scope,id,key,r.days,...r.raw[i],...r.verified[i].slice(1)].join(","));
 });
}
writeFileSync(new URL("verified-clocks.json",dir),JSON.stringify({sites,summary})+"\n");
writeFileSync(new URL("verified-clocks.csv",dir),csv.join("\n")+"\n");
for(const [code,s] of Object.entries(summary))console.log(code,s.days,s.verified.map(c=>[c[2],c[4]].map(n=>(100*n/c[0]).toFixed(3)).join("/")).join(" "));
// The standalone Accuracy and Diyanet pages also show maximum absolute error.
const countries={};
for(const [id,r] of Object.entries(records)){
 const p=points.get(id),code=p.countryCode;
 if(!["AU","MN","CA","CU","GE"].includes(code))continue;
 const counts=countries[code]??=[byCode[code],0,0,0,0,0];
 counts[1]++;
 const changed=sites.some(s=>s.id===id);
 for(const [date,...clocks] of annual.sites.some(s=>s.id===id)?r.current:r.old){
  const local=calculateDiyanetEstimate({...p,date,diyanetProfile:"world",polar:"seasonal"});
  const shift=changed?rule(id,date)[2]:0;
  keys.forEach((key,j)=>{
   const error=Math.abs(gap(minute(local[key].time),minute(clocks[j])-shift));
   counts[2]++;counts[3]+=+(error===0);counts[4]+=+(error<=1);counts[5]=Math.max(counts[5],error);
  });
 }
}
for(const [code,counts] of Object.entries(countries)){
 assert.deepEqual(counts.slice(2,5),[0,1,2].map(i=>summary[code].verified.reduce((a,r)=>a+r[i],0)));
}
const script=new URL("../../world.js",dir);
const js=readFileSync(script,"utf8");
const literal="const verifiedCountries = "+JSON.stringify(countries)+";";
assert.ok(js.includes("const verifiedCountries = "));
writeFileSync(script,js.replace(/^const verifiedCountries = .*;$/m,literal));
