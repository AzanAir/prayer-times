// Fixed 2026 study points and separate 2025 timetables. Retain all errors.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync, writeFileSync} from "node:fs";
import {join} from "node:path";
import {calculatePrayerEvents,calculateJakimHistoricalZone,calculateJakimZoneEvents} from "../dist/index.js";
const root=process.argv[2];
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const read=p=>readFileSync(join(root,p),"utf8");
const fields=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>fields.map(()=>[0,0,0,0]);
const min=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
const dms=([d,m,s])=>d+m/60+s/3600;
const refs=load("malaysia-jupem.json");
const labuan=load("malaysia-years.json").lbn25;
const extras=process.argv.includes("--additional");
const state=load("selangor-history.json");
const primary=load("../site/calendar/jakim.json").points;
const extraZones=Object.keys(refs).filter(zone=>!primary.some(r=>r[0]===zone)&&!["KDH02","KDH05"].includes(zone));
const output=[];
for(const [zone,,latitude,longitude,timezone] of extras?extraZones.map(z=>[z]):primary){
 const stateKey="zone"+zone.at(-1)+"-25";
 const pdf=zone==="WLY02"?labuan:zone==="SGR02"||zone==="SGR03"?state[stateKey]:null;
 const file=read(pdf?(zone==="WLY02"?zone:stateKey)+".csv":zone+".json");
 const digest=createHash("sha256").update(file).digest("hex");
 const data=pdf?file.trim().split("\n").map(l=>l.split(",")):JSON.parse(file).prayerTime;
 assert.equal(data.length,365);
 if(pdf)assert.equal(digest,pdf.digest);
 else assert.equal(JSON.parse(file).zone,zone);
 const solar=read("solar25-"+zone+".csv").trim().split("\n");
 assert.equal(solar.length,365);
 const url=pdf?pdf.url:"https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat&zone="+zone+"&period=duration";
 const record={zone,digest,url,...(!extras?{city:empty(),loss:empty()}:{}),area:empty(),independent:empty(),geometry:empty(),misses:[]};
 const points=refs[zone].points.map(([a,b])=>({latitude:dms(a),longitude:dms(b)}));
 const model=createHash("sha256");
 for(const [j,row] of data.entries()){
  const d=new Date(Date.UTC(2025,0,j+1)),date=d.toISOString().slice(0,10);
  if(pdf)assert.equal(row[0],date);
  else assert.equal(row.date,[date.slice(-2),"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[d.getUTCMonth()],2025].join("-"));
  const [stamp,...raw]=solar[j].split(",");
  assert.equal(stamp,date);assert.equal(raw.length,6);
  const city=!extras&&calculatePrayerEvents({date,latitude,longitude,timezone,method:"jakim"});
  const area=calculateJakimHistoricalZone({zone,date});
  if(!/^(WLY|SGR|KTN)/.test(zone))
   assert.deepEqual(area,calculateJakimZoneEvents({date,points}));
  model.update([date,...fields.map(k=>area[k].time)].join(",")+"\n");
  for(const [i,k] of fields.entries()){
   const ref=pdf?+row[i+1]:min(row[k==="sunrise"?"syuruk":k]);
   const other=i===1?Math.floor(+raw[i]):Math.ceil(Math.floor(+raw[i]*60)/60);
   assert.equal(area[k].dayOffset,0);
   const v=min(area[k].time);
   const errors=[city?min(city[k].time)-ref:0,v-ref,other-ref,v-other];
   assert.ok(errors.every(Number.isInteger));
   if(Math.abs(errors[1])>1)record.misses.push([date,k,errors[1]]);
   for(let m=0;m<=3;m++){
    ["city","area","independent","geometry"].forEach((key,n)=>{if(record[key])record[key][i][m]+=+(Math.abs(errors[n])<=m)});
    if(city)record.loss[i][m]+=+(Math.abs(errors[0])<=m&&Math.abs(errors[1])>m);
   }
  }
 }
 record.model=model.digest("hex");
 output.push(record);
 console.log(zone,record.area.map(e=>365-e[1]).join("/"),record.independent.map(e=>365-e[1]).join("/"),record.loss?.map(e=>e[1]).join("/"));
}
assert.equal(output.length,extras?15:12);
writeFileSync(new URL("../site/calendar/review/malaysia-"+(extras?"extra25":"annual25")+".json",import.meta.url),JSON.stringify(output)+"\n");
