// Independent USNO approximation, https://aa.usno.navy.mil/faq/sun_approx
// Epoch comparison against islamic-network/libraries/prayer-times at 8e1bff8.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {calculateDiyanetEstimate,calculatePrayerEvents} from "../dist/index.js";
import implementation from "../site/calendar/review/implementation.json" with {type:"json"};
const rad=Math.PI/180;
const wrap=(v,m)=>((v%m)+m)%m;
function sun(d){
 const g=(357.529+0.98560028*d)*rad;
 const q=280.459+0.98564736*d;
 const lambda=(q+1.915*Math.sin(g)+0.02*Math.sin(2*g))*rad;
 const tilt=(23.439-0.00000036*d)*rad;
 const alpha=Math.atan2(Math.cos(tilt)*Math.sin(lambda),Math.cos(lambda))/rad;
 return {dec:Math.asin(Math.sin(tilt)*Math.sin(lambda)),eq:wrap(q-alpha+180,360)-180};
}
const score=()=>({exact:0,within:0,peak:0});
function add(s,d){
 const v=Math.abs(d);
 s.exact+=+(v===0);
 s.within+=+(v<=1);
 s.peak=Math.max(v,s.peak);
}
const solar=new Map(readFileSync(process.argv[2]+"/solar.csv","utf8").trim().split("\n").map(line=>{
 const [method,date,raw]=line.split(",");
 return [method+date,Number(raw)];
}));
assert.equal(solar.size,21*365);
const rows=[];
for(const [method,p] of Object.entries(implementation)){
 const bytes=readFileSync(process.argv[2]+"/"+method+"-aladhan.json");
 const data=Object.values(JSON.parse(bytes).data).flat();
 assert.equal(data.length,365);
 const {latitude,longitude,timezone,madhab}=p;
 const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:timezone,hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
 const phi=latitude*rad,factor=madhab==="hanafi"?2:1;

 const r={method,id:p.id,hash:createHash("sha256").update(bytes).digest("hex"),localTimes:{},dated:score(),estimated:0,withinServiceRules:0,remaining:0,policyGain:0,policyLoss:0,noon:score(),point:score(),physical:score(),servicePhysical:score(),datedPhysical:score(),noonPhysical:score(),offsets:{}};
 for(const [i,{meta,date,timings}] of data.entries()){
  const start=Date.UTC(2027,0,i+1),iso=new Date(start).toISOString().slice(0,10);
  assert.equal(date.gregorian.date,iso.split("-").reverse().join("-"));
  assert.deepEqual([meta.method.id,meta.school,meta.timezone,meta.latitude,meta.longitude],[p.id,madhab.toUpperCase(),timezone,latitude,longitude]);
  const timestamp=Number(date.timestamp)*1000,local=fmt.format(timestamp);
  const [h,m,s]=local.split(":").map(Number);
  const civil=h*3600+m*60+s;
  const zone=(start+1000*civil-timestamp)/60000;
  assert.ok(Number.isInteger(zone)&&Math.abs(zone)<=840);
  r.localTimes[local]=(r.localTimes[local]??0)+1;
  const offset=meta.offset.Asr;
  r.offsets[offset]=(r.offsets[offset]??0)+1;
  // Day index relative to J2000 noon. Jan 1 2000 at 00 UTC is -0.5.
  const day=(start-Date.UTC(2000,0,1,12))/86400000;
  const epoch=day+13/24-longitude/360;
  const {dec,eq}=sun(epoch);
  const altitude=shadowDec=>Math.atan(1/(factor+Math.tan(Math.abs(phi-shadowDec))));
  function time(shadowEpoch){
   const angle=altitude(sun(shadowEpoch).dec);
   const ha=Math.acos((Math.sin(angle)-Math.sin(phi)*Math.sin(dec))/(Math.cos(phi)*Math.cos(dec)))/rad;
   return Math.round(720+zone-4*(longitude+eq-ha)+offset);
  }
  const clock=t=>{
   assert.match(t,/^([01]\d|2[0-3]):[0-5]\d(?: |$)/);
   return 60*parseInt(t)+Number(t.slice(3,5));
  };
  const target=clock(timings.Asr);
  const noon=time(day+0.5-(longitude+eq)/360);

  const dated=time(day+(h<12?1:0)+civil/86400+13/24);
  const input={latitude,longitude,timezone,date:iso};
  const az=method==="diyanet"?calculateDiyanetEstimate({...input,countryCode:"TR",diyanetProfile:"world",polar:"seasonal"}):
    calculatePrayerEvents({...input,method,madhab});
  const point=clock(az.asr.time);
  const raw=solar.get(method+iso)+zone;
  assert.ok(Number.isFinite(raw));
  const physical=Math.round(raw)+offset;
  const expected=method==="kemenag"?Math.ceil(raw)+2:method==="jakim"?Math.ceil(raw):Math.round(raw)+(method==="diyanet"?4:0);
  if(Math.abs(expected-target)>1&&Math.abs(physical-target)<=1) r.policyGain++;
  if(Math.abs(expected-target)<=1&&Math.abs(physical-target)>1) r.policyLoss++;
  r.estimated+=Number(az.asr.estimated);
  if(Math.abs(point-target)>1) {
   if(Math.abs(physical-target)<=1) r.withinServiceRules++;
   else r.remaining++;
  }
  add(r.physical,point-expected);
  add(r.servicePhysical,target-physical);
  add(r.datedPhysical,dated-physical);
  add(r.noonPhysical,noon-physical);
  add(r.dated,dated-target);
  add(r.noon,noon-target);
  add(r.point,point-target);
 }
 assert.equal(r.point.exact,p.hist[3][0]??0);
 assert.equal(r.point.within,r.point.exact+(p.hist[3][1]??0)+(p.hist[3][-1]??0));
 rows.push(r);
}
const totals={};
for(const key of ["physical","servicePhysical","datedPhysical","noonPhysical","dated","noon","point"]){
 totals[key]={exact:0,within:0,peak:0};
 for(const r of rows){
  for(const field of ["within","exact"])totals[key][field]+=r[key][field];
  totals[key].peak=Math.max(totals[key].peak,r[key].peak);
 }
}
for(const key of ["estimated","withinServiceRules","remaining","policyGain","policyLoss"])totals[key]=rows.reduce((n,r)=>n+r[key],0);
const report={year:2027,days:365,solar:"PyEphem 4.2.1",revision:"8e1bff8ae049dc1dca31a4c02ba5cc8204e1aa88",totals,rows};
writeFileSync(new URL("../site/calendar/review/asr-epochs.json",import.meta.url),JSON.stringify(report,null,2)+"\n");
console.log(totals);
