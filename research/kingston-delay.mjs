import {calculatePrayerEvents,estimateKingstonPrintedFajr} from "../dist/index.js";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const [archive,physical,jpl]=process.argv.slice(2);
const read=file=>readFileSync(file,"utf8");
const hash=text=>createHash("sha256").update(text).digest("hex");
const lines=file=>read(file).trim().split(/\r?\n/);
const inputs=file=>new Map(lines(file).map(l=>{
 const [date,...values]=l.split(",");
 return [date,values.map(Number)];
}));
const crossings=inputs(physical),reference=inputs(jpl);
const days=lines(archive).map(l=>JSON.parse(l));
assert.equal(days.length,365);
assert.equal(crossings.size,365);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>({within:0,exact:0,loss:0,exactLoss:0});
const result={source:hash(read(archive)),events:keys.map(counts),independent:counts(),delays:[0,0,0],
 agreement:0,over:0,peak:0,asymmetry:0};
const predictions=[];
for(const [i,{date,utc,diff,lat,lon,tz}] of days.entries()){
 assert.equal(date,new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10));
 assert.deepEqual([lat,lon,tz],[44.28452,-76.54206,"America/Toronto"]);
 const events=calculatePrayerEvents({latitude:lat,longitude:lon,timezone:tz,method:"isna",date});
 const target=utc.map((v,j)=>v-diff[j]);
 const preview=estimateKingstonPrintedFajr({date});
 const delay=preview.delayMinutes;
 result.delays[delay]++;
 predictions.push([date,preview.solarFajr,preview.printedEstimate,delay]);
 const value=utc[0]+delay;
 assert.equal(preview.solarFajr,events.fajr.time);
 const [hh,mm]=preview.solarFajr.split(":").map(Number);
 const printedMinute=hh*60+mm+delay;
 assert.equal(preview.printedEstimate,new Date(printedMinute*60000).toISOString().slice(11,16));
 const [dawn,noon,dusk]=crossings.get(date);
 const [jplDawn]=reference.get(date);
 assert.ok(Math.abs(jplDawn-dawn)<.1);
 const base=Math.round(dawn);
 const independent=Math.max(base,Math.min(base+2,Math.ceil(2*noon-dusk)));
 const measure=(r,t,old,v)=>{
  const within=Math.abs(t-v)<=1;
  r.within+=+within;
  r.exact+=+(t===v);
  r.loss+=+(!within&&Math.abs(t-old)<=1);
  r.exactLoss+=+(t===old&&v!==t);
 };
 keys.forEach((key,j)=>{
  assert.equal(events[key].utcMinute-Date.parse(date)/60000,utc[j]);
  measure(result.events[j],target[j],utc[j],j?utc[j]:value);
 });
 measure(result.independent,target[0],base,independent);
 result.agreement+=+(independent===value);
 result.asymmetry+=+(Math.abs(target[0]+target[5]-2*target[2])>1);
 const dist=Math.abs(value-jplDawn)*60;
 result.over+=+(dist>60);
 result.peak=Math.max(result.peak,dist);
}
result.peak=Number(result.peak.toFixed(3));
result.digest=hash(JSON.stringify(predictions));
writeFileSync(new URL("../site/calendar/review/kingston-delay.json",import.meta.url),JSON.stringify(result,null,2)+"\n");
