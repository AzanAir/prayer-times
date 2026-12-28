import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import assert from "node:assert/strict";
import {readCalendar,minute} from "./moonsighting-calendar.mjs";
import {calculatePrayerEvents,explainPrayerEvents} from "../dist/index.js";
const lines=file=>readFileSync(file,"utf8").trim().split(/\r?\n/);
const reference=new Map(lines(process.argv[2]).map(line=>{
 const r=JSON.parse(line);
 return [r.id+r.date,r];
}));
const independent=new Map(lines(process.argv[3]).map(line=>{
 const [id,date,h,fixed,moving]=line.split(",");
 return [id+date,{h:+h,fixed:+fixed,moving:moving===""?null:+moving}];
}));
const catalog=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
const results=[];
for(const year of [2027,2026,2028,2025]){
 const sample=year===2027?[...new Set([...reference.values()].map(r=>r.id))]:["MQ97H","RXJ9F"];
 for(const id of sample){
  const point=catalog.find(p=>p.id===id);
  const file=year===2027?join(process.argv[4],id+".html"):join(process.argv[5],id+"-"+year+".html");
  const {days,sha256}=readCalendar("",point,year,2,file,true);
  const newRow=()=>({days:0,baseline:[0,0,0,0],trial:[0,0,0,0],loss:[0,0,0,0],fixed:[0,0,0,0],changed:0,nonpositive:0,unordered:0,peakSeconds:0});
  const local=newRow(),estimated=newRow();
  for(const {date,clocks} of days){
   const o={...point,date,method:"moonsighting",moonsightingProfile:"method-2"};
   const raw=calculatePrayerEvents(o);
   const options={...o,moonsightingProfile:"method-2-local-asr"};
   const trial=calculatePrayerEvents(options);
   for(const k of Object.keys(raw))if(k!=="asr")assert.deepEqual(raw[k],trial[k]);
   const start=Date.parse(date)/60000;
   const {h,fixed,moving}=independent.get(id+date);
   assert.ok(clocks[2]!==null&&clocks[3]!==null);
   const target=clocks[3];
   const diff=minute(raw.asr.time)-target;
   if(year===2027){
    const archived=reference.get(id+date);
    assert.equal(diff,archived.diffs[3]);
    assert.equal(raw.asr.estimated,archived.est[3]);
   }
   const shift=trial.asr.utcMinute-raw.asr.utcMinute;
   const r=raw.asr.estimated?estimated:local;
   r.days++;
   r.nonpositive+=+(h<=0);
   r.unordered+=+(target<=clocks[2]);
   const offset=minute(raw.asr.time)-(raw.asr.utcMinute-start);
   if(shift){
    assert.ok(!raw.asr.estimated&&trial.asr.estimated&&Math.abs(shift)===1);
    assert.ok(moving!==null&&h>0);
    const explain=explainPrayerEvents(options);
    assert.deepEqual(explain.events,trial);
    assert.equal(explain.details.asr.adjustmentMinutes,shift);
    r.peakSeconds=Math.max(r.peakSeconds,Math.ceil(Math.abs(trial.asr.utcMinute-start-moving)*60));
    r.changed++;
   }
   for(let i=0;i<4;i++){
    r.baseline[i]+=+(Math.abs(diff)<=i);
    r.trial[i]+=+(Math.abs(diff+shift)<=i);
    r.loss[i]+=+(Math.abs(diff)<=i&&Math.abs(diff+shift)>i);
    r.fixed[i]+=+(Math.abs(Math.round(fixed)+offset-target)<=i);
   }
  }
  results.push({year,id,sha256,local,estimated});
 }
}
for(const year of [2027,2026,2028,2025])for(const k of ["local","estimated"]){
 const rows=results.filter(r=>r.year===year).map(r=>r[k]);
 const sum=f=>rows.reduce((s,r)=>s+f(r),0);
 console.log(year,k,sum(r=>r.days),sum(r=>r.nonpositive),sum(r=>r.unordered),sum(r=>r.changed),Math.max(...rows.map(r=>r.peakSeconds)),...["baseline","trial","loss","fixed"].map(key=>[0,1,2,3].map(i=>sum(r=>r[key][i]))));
}
writeFileSync(new URL("../site/calendar/review/moonsighting-asr.json",import.meta.url),JSON.stringify(results)+"\n");
