import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=path=>readFileSync(path,"utf8").trim().split(/\r?\n/).map(s=>s.split(","));
const minute=v=>parseInt(v)*60+Number(v.slice(-2));
const [first,prior,april,feb,astro,marka]=process.argv.slice(2);
const solar=new Map(read(astro).map(([date,...row])=>[date,row.map(Number)]));
const unique=new Map();
const dir=new URL("../site/calendar/review/",import.meta.url);
const history=JSON.parse(readFileSync(new URL("amman-window.json",dir)));
const digest=path=>createHash("sha256").update(readFileSync(path)).digest("hex");
const stats=()=>[0,0,0,0];
const group=()=>({days:0,base:keys.map(stats),trial:keys.map(stats),loss:keys.map(stats),angle:[stats(),stats()]});
const report={digests:[first,prior,april,feb,astro,marka].map(digest),combined:group(),month:group(),additional:group(),anomalies:[]};
const city=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url))).find(r=>r.id==="D4TZU");
const score=(a,diff)=>a.forEach((_,n)=>a[n]+=+(Math.abs(diff)<=n));
for(const file of [first,prior,april,feb])for(const [date,...fields] of read(file)){
 assert.equal(fields.length,6);
 for(const v of fields)assert.match(v,/^([01]\d|2[0-3]):[0-5]\d$/);
 const values=fields.map(minute);
 const targets=[];
 if(file===feb)targets.push(report.month);
 if(unique.has(date))assert.deepEqual(unique.get(date),values);
 else {
  targets.push(report.combined);
  if(file===feb)targets.push(report.additional);
  unique.set(date,values);
 }
 const base=calculatePrayerEvents({...city,date,method:"jordan"});
 const trial=calculateAmmanTimetableTrial({date});
 const [rise,early,set,late]=solar.get(date);
 assert.ok(Math.abs(minute(trial.sunrise.time)+6-rise)<=1);
 assert.ok(Math.abs(minute(trial.maghrib.time)-6-set)<=1);
 for(const g of targets){
  g.days++;
  score(g.angle[0],early-values[1]);score(g.angle[1],late-values[4]);
  keys.forEach((key,i)=>{
   const a=minute(base[key].time)-values[i],b=minute(trial[key].time)-values[i];
   score(g.base[i],a);score(g.trial[i],b);
   g.loss[i].forEach((_,n)=>g.loss[i][n]+=+(Math.abs(a)<=n&&Math.abs(b)>n));
   if(g===report.combined&&Math.abs(b)>3)report.anomalies.push({date,key,delta:b,...(i===4?{beforeSunset:set-values[i]}:{})});
  });
 }
}
assert.deepEqual(read(feb).map(r=>r[0]),Array.from({length:28},(_,i)=>"2026-02-"+String(i+1).padStart(2,"0")));
assert.equal(unique.size,96);
report.combined.trial.forEach((r,i)=>assert.deepEqual(r.map((c,j)=>c-report.additional.trial[i][j]),history.events[i].counts));
// The AIP clock basis is ambiguous. Neither interpretation is a prayer-time reference.
report.aviation=[2006,2025,2026,2027].map(year=>{
 const utc=stats(),local=stats(),outliers=[];
 const rows=read(marka);
 assert.equal(rows.length,92);
 for(const [i,[month,day,sr]] of rows.entries()){
  const d=new Date(Date.UTC(year,0,1+4*i));
  assert.equal(d.getUTCDate(),+day);
  assert.equal(d.toLocaleString("en",{month:"short",timeZone:"UTC"}).toUpperCase(),month);
  const event=calculateAmmanTimetableTrial({date:d.toISOString().slice(0,10)}).sunrise;
  const diff=event.utcMinute-d.getTime()/60000-minute(sr);
  score(utc,diff);score(local,minute(event.time)-minute(sr));
  if(Math.abs(diff)>3)outliers.push([month,day,diff]);
 }
 return {year,utc,local,outliers};
});
writeFileSync(new URL("amman-month.json",dir),JSON.stringify(report)+"\n");
console.log(report.combined,report.anomalies,report.aviation[0]);
