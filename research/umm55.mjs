// Fixed 1448 comparison. Use the calendar's own month labels, never infer them from the Isha column.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {explainPrayerEvents,isRamadanNight} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=name=>JSON.parse(readFileSync(name));
const catalog=read("../location-catalog/locations.json");
const dir="test-data/private/0.5.0/umm-al-qura/";
const prior=read(dir+"manifest.json");
const old=read("site/calendar/review/umm45.json");
const minutes=s=>parseInt(s)*60+Number(s.slice(-2));
const empty=()=>keys.map(()=>[0,0,0,0]);
const bucket=()=>({days:0,regular:empty(),evening:empty(),printed:empty(),ephem:empty(),rounded:empty(),loss:empty(),gain:empty()});
const data={keys,cities:{},total:bucket()};
for(const [city,id] of Object.entries({makkah:"9TBAN",madinah:"XARNW",riyadh:"PALSX",dammam:"HARGS"})){
 const {rows,digest}=JSON.parse(execFileSync(process.argv[2]??"python3",["-B","research/umm45.py",city]));
 assert.equal(rows.length,355);
 const {latitude,longitude,timezone}=catalog.find(p=>p.id===id);
 const summary=data.cities[city]={...bucket(),id,latitude,longitude,timezone,digest,
  source:"https://qurancomplex.gov.sa/files/prayer-calendar-1448-"+city+".pdf",overlap:0,overlapExact:0,beforeNoon:0,
  intervals:{},months:[],outliers:[]};
 const hash=createHash("sha256");
 const sample=prior.entries.find(p=>p.point.id===id);
 const previous=new Map();
 if(sample){
  const bytes=readFileSync(dir+sample.file);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),sample.sha256);
  for(const row of bytes.toString().trim().split("\n").slice(1)){
   const [date,...cols]=row.split(",");
   previous.set(date,cols.slice(0,6).map(minutes));
  }
 }
 for(const [i,{date,month,clocks,solar}] of rows.entries()){
  assert.equal(date,new Date(Date.UTC(2026,5,16+i)).toISOString().slice(0,10));
  const night=month===9;
  assert.equal(night,date>="2027-02-08"&&date<="2027-03-08");
  const eveningFlag=isRamadanNight(date,{firstEvening:"2027-02-07",eidEve:"2027-03-08"});
  assert.equal(eveningFlag!==night,date==="2027-02-07"||date==="2027-03-08");
  const interval=clocks[5]-clocks[4];
  assert.equal(interval,night?120:90);
  summary.intervals[interval]=(summary.intervals[interval]??0)+1;
  if(clocks[2]<720)summary.beforeNoon++;
  if(previous.has(date)){
   summary.overlap++;
   summary.overlapExact+=clocks.filter((v,k)=>v===previous.get(date)[k]).length;
  }
  const opts={date,latitude,longitude,timezone,method:"umm-al-qura"};
  const regular=explainPrayerEvents(opts),printed=explainPrayerEvents({...opts,ramadanNight:night});
  const projected=explainPrayerEvents({...opts,ramadanNight:eveningFlag});
  const base=Date.parse(date)/60000-180;
  const monthStats=summary.months[month-1]??={...bucket(),month,start:date};
  monthStats.end=date;
  const groups=[monthStats,summary,data.total];
  for(const s of groups)s.days++;
  const independent=solar.map(Math.round);
  independent.push(independent[4]+(night?120:90));
  hash.update([date,...keys.map(k=>printed.events[k].utcMinute)].join(",")+"\n");
  for(const [j,key] of keys.entries()){
   const raw=regular.events[key].utcMinute-base;
   const adjusted=printed.events[key].utcMinute-base;
   assert.equal(adjusted-raw,key==="isha"&&night?30:0);
   const detail=printed.details[key];
   const value=detail.baseUtcMs/60000+detail.adjustmentMinutes-base;
   const rounded=key==="sunrise"?Math.floor(value):Math.ceil(value);
   const gap=adjusted-clocks[j],alt=rounded-clocks[j];
   if(Math.abs(gap)>1)summary.outliers.push({date,key,error:gap,solarError:independent[j]-clocks[j]});
   for(const s of groups)for(let t=0;t<=3;t++){
    for(const [variant,n] of Object.entries({regular:raw,evening:projected.events[key].utcMinute-base,printed:adjusted,ephem:independent[j],rounded}))
     s[variant][j][t]+=+(Math.abs(n-clocks[j])<=t);
    s.loss[j][t]+=+(Math.abs(gap)<=t&&Math.abs(alt)>t);
    s.gain[j][t]+=+(Math.abs(gap)>t&&Math.abs(alt)<=t);
   }
  }
 }
 summary.engine=hash.digest("hex");
 if(city==="makkah"){
  for(const [variant,field] of Object.entries({regular:"default",printed:"ramadan",ephem:"ephem",rounded:"rounded",outliers:"outliers"}))
   assert.deepEqual(summary[variant],old[field]);
  assert.deepEqual(summary.loss.map(r=>r[0]),old.exactLoss);
 }
 console.log(city,summary.overlap,summary.overlapExact,summary.printed.map(a=>a[1]),summary.printed.map(a=>a[3]),summary.outliers.slice(0,2));
}
writeFileSync("site/calendar/review/umm55.json",JSON.stringify(data)+"\n");
