// Paired comparisons at fixed city points. Reuse checked exports without pooling studies.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import {calculatePrayerEvents,calculateJakimHistoricalZone,calculateJakim2027Trial} from "../dist/index.js";
const root=new URL("../site/calendar/",import.meta.url);
const load=name=>JSON.parse(readFileSync(new URL(name+".json",root)));
const years=load("review/kelantan-years"),direct=load("review/jakim-direct");
const places=load("review/places").filter(r=>r.method==="jakim");
const fields=["fajr","syuruk","dhuhr","asr","maghrib","isha"];
const keys=["fajr","sunrise",...fields.slice(2)];
const minute=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
const empty=()=>[0,0,0,0];
const results=[];
for(const [zone,,latitude,longitude,timezone] of load("jakim").points){
 const kelantan=["KTN01","KTN02"].includes(zone);
 for(const year of kelantan?[2022,2023,2024,2025,2026,2027]:[2026]){
  const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
  const source=JSON.parse(readFileSync(join(process.argv[2],zone+(year===2026?"-direct":"-"+year+"-01-01")+".json")));
  assert.equal(source.zone,zone);
  assert.equal(source.prayerTime.length,days);
  const a=years.find(r=>r.zone===zone&&r.year===year);
  const city=keys.map(empty),regional=keys.map(empty),area=keys.map(empty);
  const lost=empty(),gain=empty(),areaLoss=keys.map(empty);
  const clocks=source.prayerTime.map((r,j)=>{
   const date=new Date(Date.UTC(year,0,j+1)).toISOString().slice(0,10);
   const options={date,latitude,longitude,timezone,method:"jakim"};
   const base=calculatePrayerEvents(options);
   const local=calculatePrayerEvents({...options,jakimRegion:kelantan?"kelantan":undefined});
   const trial=year===2027?calculateJakim2027Trial({date,area:zone}):calculateJakimHistoricalZone({zone,date});
   return [date,...fields.map((f,i)=>{
    const key=keys[i],ref=r[f].slice(0,5);
    if(!kelantan||i!==5)assert.deepEqual(local[key],base[key]);
    const errors=[base,local,trial].map(e=>{
     assert.equal(e[key].dayOffset,0);
     return Math.abs(minute(e[key].time)-minute(ref));
    });
    for(let n=0;n<4;n++){
     const [b,c,d]=errors.map(v=>v<=n);
     city[i][n]+=+b; regional[i][n]+=+c; area[i][n]+=+d;
     areaLoss[i][n]+=+(b&&!d);
     if(i===5){lost[n]+=+(b&&!c);gain[n]+=+(!b&&c)}
    }
    return year===2026?ref:minute(ref);
   })];
  });
  const sha=createHash("sha256").update(JSON.stringify(clocks)).digest("hex");
  assert.equal(sha,year===2026?direct.find(r=>r.zone===zone).sha256:a.sha256);
  if(a)assert.deepEqual(area,a.events);
  if(year===2026){
   const p=places.find(r=>r.name===zone);
   assert.deepEqual(city,p.events.map((e,i)=>[...e.slice(1),...p.windows[i]]));
  }
  results.push({zone,year,days,city,regional,area,lost,gain,areaLoss});
 }
}
writeFileSync(new URL("review/jakim-region-replay.json",root),JSON.stringify(results)+"\n");
