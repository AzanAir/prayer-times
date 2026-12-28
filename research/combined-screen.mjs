// Sweep solar days in the northern transition band. No reference clocks are used.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {experimentalMinutes} from "../dist/turkey.js";
import {offsetResolver} from "../dist/timezone.js";
const points=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
assert.equal(points.length,8490);
const sample=points.filter(p=>p.latitude>=48&&p.latitude<=67);
assert.equal(sample.length,3060);
const results=[],conflicts=[];
for(let year=2025;year<=2036;year++){
 const start=Date.UTC(year,0,1)/86400000,end=Date.UTC(year+1,0,1)/86400000;
 const report={year,days:0,changed:0,sites:0,both:0,interactions:0,overlap:0,minGap:1440,unresolved:0};
 for(const p of sample){
  const offset=offsetResolver(p.timezone);
  function series(clock,motion){
   const times=[];
   for(let d=start;d<end;d++){
    try {times.push(experimentalMinutes(d,p.latitude,p.longitude,false,undefined,"seasonal",clock,motion));}
    catch(e){if(e.message!=="local_prayer_unresolved")throw e;times.push(null);}
   }
   return times;
  }
  const base=series(undefined,false),joint=series(offset,true);
  let affected=false;
  for(let i=0;i<base.length;i++){
   const a=base[i],b=joint[i];
   report.days++;
   assert.equal(!!a,!!b);
   if(!a){report.unresolved++;continue;}
   for(let k=1;k<5;k++)assert.equal(a[k],b[k]);
   if(a[0]===b[0]&&a[5]===b[5])continue;
   affected=true;
   report.changed++;
   for(const gap of [b[0]-joint[i-1]?.[5],joint[i+1]?.[0]-b[5]]){
    assert.ok(Number.isFinite(gap));
    report.minGap=Math.min(report.minGap,gap);
    if(gap<=0)report.overlap++;
   }
  }
  if(!affected)continue;
  report.sites++;
  const moving=series(undefined,true),pre=series(offset,false);
  let m=false,h=false;
  for(let i=0;i<base.length;i++){
   if(!base[i])continue;
   for(const k of [0,5]){
    const x=moving[i][k],y=pre[i][k],a=base[i][k],b=joint[i][k];
    m ||= x!==a;
    h ||= y!==a;
    if(b!==x&&b!==y)report.interactions++;
   }
  }
  if(m&&h){
   report.both++;
   conflicts.push({id:p.id,year});
  }
  assert.deepEqual(joint,m?moving:pre,p.id+" "+year);
 }
 results.push(report);
 console.log(JSON.stringify(report));
}
writeFileSync(new URL("../site/calendar/review/combined-screen.json",import.meta.url),JSON.stringify(results)+"\n");
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(conflicts)+"\n");
