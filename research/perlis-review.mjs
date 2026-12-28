// Inputs: output of perlis-solar.py, directory of private e-Solat exports.
import assert from "node:assert/strict";
import {readFileSync as read,writeFileSync} from "node:fs";
import {join} from "node:path";
import {calculateJakim2027Trial,calculateJakimZoneEvents,calculateJakimHistoricalZone} from "../dist/index.js";
const [file,folder]=process.argv.slice(2);
const minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3,5));
const solar=read(file,"utf8").trim().split(/\r?\n/).map(line=>line.split(","));
const months="Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ");
const west={latitude:6+25/60+22/3600,longitude:100+7/60+15/3600},east={latitude:6.53059,longitude:100.37136};
const results=[];
assert.equal(solar.length,1095);
let hulu;
for(const year of [2025,2026,2027]){
 const load=zone=>{
  const data=JSON.parse(read(join(folder,zone+"-"+year+".json")));
  assert.equal(data.zone,zone);
  assert.equal(data.status,"OK!");
  assert.equal(data.prayerTime.length,365);
  return data.prayerTime;
 };
 const rows=load("PLS01");
 const district=year===2027?load("SGR01"):null;
 const score=()=>[0,0,0,0];
 const r={year,single:score(),pair:score(),fixed:score(),jpl:score(),pyephem:score(),
  lostExact:0,lost:0,gained:0,changed:0,maxSeconds:0,misses:[]};
 for(const [j,row] of rows.entries()){
  const d=new Date(Date.UTC(year,0,1+j)),date=d.toISOString().slice(0,10);
  assert.equal(row.date,date.slice(-2)+"-"+months[d.getUTCMonth()]+"-"+year);
  assert.match(row.syuruk,/^\d\d:\d\d:00$/);
  const [stamp,...values]=solar[365*(year-2025)+j];
  assert.equal(stamp,date);
  const [wj,wp,ej,ep,hj,hp]=values.map(Number);
  assert.ok(ej<wj&&ep<wp);
  r.maxSeconds=Math.max(r.maxSeconds,Math.abs(wj-wp)*60,Math.abs(ej-ep)*60);
  const a=calculateJakimZoneEvents({date,points:[west]});
  const b=calculateJakimZoneEvents({date,points:[west,east]});
  if(year===2026)assert.deepEqual(a,calculateJakimHistoricalZone({zone:"PLS01",date}));
  if(year===2027)assert.deepEqual(b,calculateJakim2027Trial({area:"PLS01",date}));
  for(const key of ["imsak","fajr","dhuhr","asr","maghrib","isha"])assert.deepEqual(a[key],b[key]);
  const v=minutes(row.syuruk),one=minutes(a.sunrise.time)-v,two=minutes(b.sunrise.time)-v;
  for(let m=0;m<=3;m++){
   r.single[m]+=+(Math.abs(one)<=m);r.pair[m]+=+(Math.abs(two)<=m);
   r.fixed[m]+=+(Math.abs(one-1)<=m);
   r.jpl[m]+=+(Math.abs(Math.floor(ej)-v)<=m);
   r.pyephem[m]+=+(Math.abs(Math.floor(ep)-v)<=m);
  }
  r.changed+=+(one!==two);
  r.lostExact+=+(one===0&&two!==0);
  r.lost+=+(Math.abs(one)<=1&&Math.abs(two)>1);
  r.gained+=+(Math.abs(one)>1&&Math.abs(two)<=1);
  if(Math.abs(one)>1)r.misses.push({date,single:one,pair:two,jpl:Math.floor(ej)-v,pyephem:Math.floor(ep)-v});
  if(date==="2027-03-03"){
   assert.equal(district[j].date,row.date);
   const target=minutes(district[j].fajr);
   hulu={date,jplSeconds:+((hj-target)*60).toFixed(2),pyephemSeconds:+((hp-target)*60).toFixed(2)};
  }
 }
 r.maxSeconds=+r.maxSeconds.toFixed(3);
 results.push(r);
}
writeFileSync(new URL("../site/calendar/review/perlis.json",import.meta.url),JSON.stringify({west,east,results,hulu},null,2)+"\n");
console.log(JSON.stringify({results,hulu}));
