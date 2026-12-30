import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateAmmanTimetableTrial,calculatePrayerEvents} from "../dist/index.js";
const dir="test-data/private/swarm/";
const html=readFileSync(dir+"amman53/husna.html","utf8");
const digest=createHash("sha256").update(html).digest("hex");
assert.equal(digest,"1e16cd33f3379e9b8487e6e03503492f3632b930eeb4ad6ca6cc5a2f3dbe090c");
const text=html.split("إمساكية رمضان 2025 لمدينة عمان</h2>")[1].split("</table>")[0];
const cells=[...text.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(([,s])=>s.replace(/<[^>]+>/g," ").trim().split(/\s+/));
assert.equal(cells.shift().join(" "),"رمضان التاريخ الفجر الشروق الظهر العصر المغرب العشاء");
assert.equal(cells.length,30);
const minutes=s=>{assert.match(s,/^[0-2]\d:[0-5]\d$/);return parseInt(s)*60+Number(s.slice(-2));};
const previous=readFileSync(dir+"jordan48/spring.csv","utf8").trim().split(/\r?\n/).filter(s=>s.startsWith("2025-03-")).map(s=>s.split(","));
assert.equal(previous.length,6);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const east={latitude:31.98333,longitude:35.98333,timezone:"Asia/Amman",method:"jordan"};
const report={keys,digest,source:"https://husna.fm/محلي/إمساكية-رمضان-2025-الأردن",days:cells.length,trial:keys.map(()=>[0,0,0,0]),differences:[],eastSunriseGaps:{},east};
const hash=createHash("sha256");
for(const [i,[day,md,...values]] of cells.entries()){
 const date="2025-03-"+String(i+1).padStart(2,"0");
 assert.equal(+day,i+1);
 assert.equal(md,date.slice(5).replace("-","/"));
 assert.equal(values.length,6);
 const clocks=values.map((v,k)=>minutes(v)+(k>=3?720:0));
 assert.ok(clocks.every((v,k)=>v<1440&&(!k||v>clocks[k-1])));
 const trial=calculateAmmanTimetableTrial({date});
 const sunrise=calculatePrayerEvents({...east,date}).sunrise;
 const gap=minutes(sunrise.time)-clocks[1];
 report.eastSunriseGaps[gap]=(report.eastSunriseGaps[gap]??0)+1;
 assert.equal(sunrise.utcMinute-trial.sunrise.utcMinute,6);
 hash.update([date,...keys.map(k=>trial[k].utcMinute),sunrise.utcMinute].join(",")+"\n");
 for(const [j,key] of keys.entries()){
  const delta=minutes(trial[key].time)-clocks[j];
  for(let t=0;t<=3;t++)report.trial[j][t]+=+(Math.abs(delta)<=t);
  if(i<6){
   assert.equal(previous[i][0],date);
   const shift=clocks[j]-minutes(previous[i][1+j]);
   if(shift)report.differences.push({date,key,radioMinusIndex:shift,trialMinusRadio:delta});
  }
 }
}
report.engine=hash.digest("hex");
writeFileSync("site/calendar/review/amman53.json",JSON.stringify(report,null,2)+"\n");
console.log(report);
