// Compare explicitly selected seasonal policies. Do not select by place ID.
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { calculateDiyanetEstimate as calc } from "../dist/index.js";
import { calendarPoint } from "./calendar-point.mjs";
const points = JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
const byId = new Map(points.map(p=>[p.id,p]));
const keys = ["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const result = {years:{},archive:{locations:0,days:0,changed:0,won:0,lost:0}};
function run(point,date,trial){
  try {
    return calc({...point,date,diyanetProfile:"world",polar:"seasonal",
      ...(trial?{diyanetDawnTransition:"pre-midnight"}:{})});
  } catch(e) {
    if(e instanceof RangeError && e.message==="local_prayer_unresolved") return null;
    throw e;
  }
}
function compare(base,trial){
  assert.equal(!!trial,!!base);
  if(!trial)return 0;
  for(const k of keys.slice(1))assert.equal(trial[k].utcMinute,base[k].utcMinute);
  assert.deepEqual(trial.imsak,trial.fajr);
  return trial.fajr.utcMinute-base.fajr.utcMinute;
}
const entries = new Map();
for(const name of ["docs-next/controls","docs-next/valid","annual103/prior184","annual103/annual","annual103/quarantine/nuuk-partial","polar2027/annual"]){
  for(const entry of JSON.parse(readFileSync(process.argv[2]+"/"+name+".json")))entries.set(entry.id,entry);
}
const minute = s=>parseInt(s)*60+Number(s.slice(-2));
for(const entry of entries.values()){
  const p = calendarPoint(byId,entry);
  const a = result.archive;
  a.locations++;
  const bases=entry.days.map(([date])=>run(p,date,false));
  for(const [i,[date,t]] of entry.days.entries()){
    const b=bases[i], alt=run(p,date,true);
    assert.ok(b&&alt);
    a.days++;
    if(!compare(b,alt))continue;
    a.changed++;
    const match=e=>Math.abs((minute(e.fajr.time)-minute(t)+2160)%1440-720)<=1;
    a.won+=+(!match(b)&&match(alt));
    a.lost+=+(match(b)&&!match(alt));
  }
}
console.log(result.archive);
for(const year of [2025,2026,2027,2028]){
  const stats=result.years[year]={locations:0,days:0,affected:0,changed:0,unresolved:0,overlap:0,minGap:null};
  // Below 48 N a summer midnight Sun depression exceeds 18 degrees.
  // Above 67 N the horizon is absent in summer. Include the boundary band.
  const dates=Array.from({length:(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000},
    (_,i)=>new Date(Date.UTC(year,0,i+1)).toISOString().slice(0,10));
  for(const p of points.filter(p=>p.latitude>=48&&p.latitude<=67)){
    stats.locations++;
    const bases=dates.map(date=>run(p,date,false));
    let changed=false,prev;
    for(const [i,date] of dates.entries()){
      const trial=run(p,date,true);
      stats.days++;
      const delta=compare(bases[i],trial);
      if(!trial)stats.unresolved++;
      if(delta){
        changed=true;
        stats.changed++;
        assert.ok(prev);
        const gap=trial.fajr.utcMinute-prev.isha.utcMinute;
        if(gap<=0)stats.overlap++;
        stats.minGap=Math.min(stats.minGap??Infinity,gap);
      }
      prev=trial;
    }
    if(changed)stats.affected++;
  }
  console.log(year,stats);
}
assert.equal(result.archive.locations,750);
assert.equal(result.archive.days,273587);
assert.equal(result.archive.lost,0);
assert.ok(Object.values(result.years).every(y=>y.overlap===0));
writeFileSync(new URL("../site/calendar/review/transition.json",import.meta.url),JSON.stringify(result,null,2)+"\n");
