// Offline replay. Compare zones separately and never pool years with existing samples.
import {readFileSync as read, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {join} from "node:path";
import {calculatePrayerEvents,calculateJakimZoneEvents,calculateJakimHistoricalZone,calculateJakim2027Trial} from "../dist/index.js";
import points from "./malaysia-jupem.json" with {type:"json"};
const [path,solar]=process.argv.slice(2);
const fields=["fajr","syuruk","dhuhr","asr","maghrib","isha"];
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const months="Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ");
const counts=()=>keys.map(()=>[0,0,0,0]);
const output=[];
for(const zone of ["KTN01","KTN02"]){
 const [latitude,longitude]=points[zone].points[0].map(([d,m,s])=>d+m/60+s/3600);
 for(let year=2020;year<=2027;year++){
  const source=JSON.parse(read(join(path,zone+(year===2026?"-direct":"-"+year+"-01-01")+".json")));
  assert.equal(source.zone,zone);
  assert.equal(source.periodType,year===2026?"year":"duration");
  assert.equal(source.status,"OK!");
  const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
  assert.equal(source.prayerTime.length,days);
  const sol=read(join(solar,"solar-"+zone+"-"+year%100+".csv"),"utf8").trim().split("\n");
  assert.equal(sol.length,days);
  const events=counts(),geometry=counts(),independent=counts(),other=[0,0,0,0],misses=[];
  const periods=year===2020?["2020-01-01","2020-04-01","2020-04-24"].map(start=>({start,days:0,old:[0,0,0,0],current:[0,0,0,0]})):[];
  const clocks=source.prayerTime.map((r,j)=>{
   const d=new Date(Date.UTC(year,0,1+j)),date=d.toISOString().slice(0,10);
   assert.equal(r.date,date.slice(-2)+"-"+months[d.getUTCMonth()]+"-"+year);
   const [stamp,...mins]=sol[j].split(",");
   assert.equal(stamp,date);
   assert.equal(mins.length,year===2020?7:6);
   const trial=calculateJakimZoneEvents({date,points:[{latitude,longitude}],jakimRegion:"kelantan"});
   const old=calculatePrayerEvents({date,latitude,longitude,method:"jakim",timezone:"Asia/Kuala_Lumpur"});
   if(year>=2022)assert.deepEqual(trial,year===2027?calculateJakim2027Trial({date,area:zone}):calculateJakimHistoricalZone({zone,date}));
   return [date,...fields.map((f,i)=>{
    const text=r[f],key=keys[i];
    assert.match(text,/^([01]\d|2[0-3]):[0-5]\d:00$/);
    const ref=Number(text.slice(0,2))*60+Number(text.slice(3,5));
    const local=e=>e.utcMinute-d.getTime()/60000+480;
    const value=local(trial[key]);
    const raw=Number(mins[i]);
    assert.ok(Number.isFinite(raw));
    const astro=i===1?Math.floor(raw):Math.ceil(Math.floor(raw*60)/60);
    if(i===0&&year===2020){
     const period=periods.filter(p=>p.start<=date).at(-1);
     period.days++;
     const earlier=Math.ceil(Math.floor(Number(mins[6])*60)/60);
     assert.ok(Number.isFinite(earlier));
     for(let n=0;n<4;n++){
      period.old[n]+=+(Math.abs(earlier-ref)<=n);
      period.current[n]+=+(Math.abs(astro-ref)<=n);
     }
    }
    for(let n=0;n<4;n++){
     events[i][n]+=+(Math.abs(value-ref)<=n);
     geometry[i][n]+=+(Math.abs(value-astro)<=n);
     independent[i][n]+=+(Math.abs(astro-ref)<=n);
     if(i===5)other[n]+=+(Math.abs(local(old[key])-ref)<=n);
    }
    if(Math.abs(value-ref)>1)misses.push({
     date,key,delta:value-ref,independentDelta:astro-ref,
     ...(key==="fajr"?{reminderGap:ref-Number(r.imsak.slice(0,2))*60-Number(r.imsak.slice(3,5))}:{})
    });
    return ref;
   })];
  });
  const sha256=createHash("sha256").update(JSON.stringify(clocks)).digest("hex");
  output.push({zone,year,days,sha256,events,geometry,independent,other,periods,misses});
  console.log(zone,year,events.map(a=>a[1]).join("/"),other[3],Math.min(...geometry.map(a=>a[1])));
 }
}
writeFileSync(new URL("../site/calendar/review/kelantan-years.json",import.meta.url),JSON.stringify(output)+"\n");
