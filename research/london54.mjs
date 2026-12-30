import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateLondonTimetableTrial} from "../dist/index.js";
import {londonTwilight} from "../dist/london.js";
const file=readFileSync("test-data/private/swarm/london54/rows.json");
const digest=createHash("sha256").update(file).digest("hex");
assert.equal(digest,"e9fdf502a8e2233c9a4a1de1e278717185b22ecd2d207558cc7f60e93c3c8af0");
const {somers,office}=JSON.parse(file);
const keys=["fajr","sunrise","dhuhr","asr","hanafi","maghrib","isha"];
const empty=()=>[0,0,0,0];
const officeMap=new Map(office.map(([date,...t])=>[date,t]));
assert.equal(officeMap.size,31);
assert.equal(somers.length,365);
const report={digest,keys,baseline:keys.map(empty),loss:keys.map(empty),annual:keys.map(empty),office:keys.map(empty),overlap:keys.map(empty),officeDifferences:[],misses:[],weekdayConflict:"2025-09-30"};
const minute=e=>parseInt(e.time)*60+Number(e.time.slice(-2))+1440*e.dayOffset;
const add=(counts,d)=>{for(let k=0;k<4;k++)counts[k]+=+(Math.abs(d)<=k);};
const hash=createHash("sha256");
for(const [i,[date,...ref]] of somers.entries()){
 assert.equal(date,new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10));

 const p={latitude:51.5073,longitude:-0.12755,timezone:"Europe/London",method:"mwl",date};
 const s=calculatePrayerEvents(p),h=calculatePrayerEvents({...p,madhab:"hanafi"});
 const {dawn,dusk}=londonTwilight(Date.parse(date));
 const rise=minute(s.sunrise)-3,set=minute(s.maghrib)+3;
 const trial=[rise-dawn,rise,minute(s.dhuhr)+5,minute(s.asr),minute(h.asr),set,set+dusk];
 for(const madhab of ["standard","hanafi"]){
  const events=calculateLondonTimetableTrial({date,madhab});
  assert.deepEqual(["fajr","sunrise","dhuhr","asr","maghrib","isha"].map(k=>minute(events[k])),trial.filter((_,k)=>k!==(madhab==="standard"?4:3)));
 }
 hash.update([date,...trial].join(",")+"\n");
 const o=officeMap.get(date);
 for(const [j,key] of keys.entries()){
  const d=trial[j]-ref[j];
  const base=minute(key==="hanafi"?h.asr:s[key])-ref[j];
  add(report.baseline[j],base);
  for(let t=0;t<=3;t++)report.loss[j][t]+=+(Math.abs(base)<=t&&Math.abs(d)>t);
  add(report.annual[j],d);
  if(Math.abs(d)>1)report.misses.push({date,key,minutes:d});
  if(!o||j===4)continue;
  const officeTime=o[j>4?j-1:j];
  add(report.office[j],trial[j]-officeTime);
  add(report.overlap[j],officeTime-ref[j]);
  if(officeTime!==ref[j])report.officeDifferences.push({date,key,minutes:officeTime-ref[j]});
 }
}
report.office[4]=report.overlap[4]=null;
report.engine=hash.digest("hex");
writeFileSync("site/calendar/review/london54.json",JSON.stringify(report,null,2)+"\n");
console.log(report.annual,report.office,report.overlap,report.officeDifferences.length,report.misses.length,report.misses.slice(0,8));
