// Inputs: five-row primary sample and Python interpreter with PyMuPDF and PyEphem.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {explainPrayerEvents} from "../dist/index.js";
const {digest,rows}=JSON.parse(execFileSync(process.argv[3]??"python3",["-B","research/umm45.py"]));
const old=readFileSync(process.argv[2],"utf8");
assert.equal(createHash("sha256").update(old).digest("hex"),"99d9cfe80bbe6fa5f2e00810735547aae6deac7a46da5384aebc9bf91dbaf898");
const sample=old.trim().split(/\r?\n/).map(x=>x.split(",")).filter(r=>r[7]==="9TBAN");
const {points}=JSON.parse(readFileSync("site/calendar/umm-al-qura.json"));
const [,name,latitude,longitude,timezone]=points.find(p=>p[0]==="9TBAN");
assert.deepEqual([latitude,longitude,timezone],[21.399587,39.820917,"Asia/Riyadh"]);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0,0]);
const bucket=()=>({days:0,default:empty(),ramadan:empty(),ephem:empty(),rounded:empty(),exactLoss:keys.map(()=>0)});
const summary={digest,city:name,start:rows[0].date,end:rows.at(-1).date,overlap:0,...bucket(),months:[],outliers:[]};
for(const [i,{date,month,clocks,solar}] of rows.entries()){
 assert.equal(date,new Date(Date.UTC(2026,5,16+i)).toISOString().slice(0,10));
 const prior=sample.find(r=>r[0]===date);
 if(prior){
  assert.deepEqual(prior.slice(1,7).map(x=>parseInt(x)*60+Number(x.slice(-2))),clocks);
  summary.overlap++;
 }
 const night=month===9;
 assert.equal(night,date>="2027-02-08"&&date<="2027-03-08");
 assert.equal(clocks[5]-clocks[4],night?120:90);
 const options={date,latitude,longitude,timezone,method:"umm-al-qura"};
 const base=explainPrayerEvents(options);
 const aware=explainPrayerEvents({...options,ramadanNight:night});
 const origin=Date.parse(date)/60000-180;
 const monthly=summary.months[month-1]??={month,start:date,...bucket()};
 monthly.end=date;
 monthly.days++;
 summary.days++;
 const ephem=solar.map(Math.round);
 ephem.push(ephem[4]+(night?120:90));
 for(const [index,key] of keys.entries()){
  const raw=base.events[key].utcMinute-origin;
  const adjusted=aware.events[key].utcMinute-origin;
  assert.equal(adjusted-raw,key==="isha"&&night?30:0);
  const event=aware.details[key];
  const value=event.baseUtcMs/60000+event.adjustmentMinutes-origin;
  const rounded=key==="sunrise"?Math.floor(value):Math.ceil(value);
  if(Math.abs(adjusted-clocks[index])>1)summary.outliers.push({date,key,error:adjusted-clocks[index],solarError:ephem[index]-clocks[index]});
  for(const entry of [summary,monthly]){
   for(const [variant,clock] of Object.entries({default:raw,ramadan:adjusted,ephem:ephem[index],rounded})){
    for(let n=0;n<4;n++)entry[variant][index][n]+=+(Math.abs(clock-clocks[index])<=n);
   }
   entry.exactLoss[index]+=+(adjusted===clocks[index]&&rounded!==clocks[index]);
  }
 }
}
assert.equal(summary.overlap,2);
for(const k of ["default","ramadan","ephem","rounded","exactLoss","outliers"])console.log(k,summary[k]);
writeFileSync("site/calendar/review/umm45.json",JSON.stringify(summary)+"\n");
