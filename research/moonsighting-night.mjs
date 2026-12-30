// Inputs are the private geometry export of moonsighting-polar.mjs.
// Only publish aggregate comparisons. Nulls remain missing.
import { readFileSync,writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { calculatePrayerEvents as calc } from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0]);
const trial={id:"previousNight",days:0,events:empty(),baseline:empty(),
  changed:0,lost:0,exactLost:0,large:0,largest:0,conflicts:0};
let fixedNoonMisses=0, freePairMisses=0;
const seen=new Set();
for(const line of readFileSync(process.argv[2],"utf8").trim().split(/\r?\n/)){
 const {id,date,lat:latitude,lon:longitude,tz:timezone,utc,est,diffs,noonAsrGap}=JSON.parse(line);
 assert.ok(!seen.has(id+date));
 seen.add(id+date);
 trial.days++;
 assert.ok(Number.isInteger(diffs[2]));
 fixedNoonMisses+=+(noonAsrGap-diffs[2]<=-3);
 freePairMisses+=+(noonAsrGap<=-6);
 trial.conflicts+=+(noonAsrGap<=-2);
 const o={method:"moonsighting",date,timezone,latitude,longitude};
 const alt=calc({...o,moonsightingProfile:"method-2-previous-night"});
 for(const [i,k] of keys.entries()){
   const delta=alt[k].utcMinute-Date.parse(date)/60000-utc[i];
   if(i>0||est[1])assert.equal(delta,0);
   if(delta!==0)trial.changed++;
   if(diffs[i]===null)continue;
   const a=diffs[i],b=a+delta;
   trial.largest=Math.max(trial.largest,Math.abs(delta));
   if(Math.abs(delta)>15)trial.large++;
   for(const [counts,d] of [[trial.baseline[i],a],[trial.events[i],b]]){
     counts[0]++;counts[1]+=+(d===0);counts[2]+=+(Math.abs(d)<=1);
   }
   trial.lost+=+(Math.abs(a)<=1&&Math.abs(b)>1);
   trial.exactLost+=+(a===0&&b!==0);
 }
}
assert.equal(trial.days,7665);
assert.deepEqual([trial.conflicts,fixedNoonMisses,freePairMisses],[209,149,0]);
writeFileSync(new URL("../site/calendar/review/previous-night.json",import.meta.url),JSON.stringify(trial)+"\n");
