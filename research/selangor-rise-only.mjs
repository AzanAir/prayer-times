// Retrospective comparison only. Keep the clock of the other five events unchanged.
import {readFileSync as read,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateJakimZoneEvents as zoneEvents,calculateJakimHistoricalZone as historical} from "../dist/index.js";
import zones from "../site/calendar/review/zones.json" with {type:"json"};
const root=process.argv[2];
function input(p,hash){
 const b=read(root+"/"+p);
 assert.equal(createHash("sha256").update(b).digest("hex"),hash,p);
 return b.toString().trim();
}
const physical=new Map();
for(const line of input("swarm/sgr29/physical.csv","11e6a076f94e36ca4be6c0066f008ca9596d46a48dad92be841d8d27684573d2").split("\n")){
 const [date,site,a,b]=line.split(",");
 if(!physical.has(date))physical.set(date,{});
 const day=physical.get(date);
 assert.ok(!day[site]&&Math.abs(a-b)<1/60);
 day[site]=[+a,+b];
}
assert.equal(physical.size,3287);
const press=new Set(Object.values(JSON.parse(input("swarm/jakim28/newspaper.json","65aead8e23ce2db3ee1c66f57de2c8403f4eed91f970ff76f2824b3e5d5240f3"))).flatMap(v=>v.rows.map(r=>r.date)));
assert.equal(press.size,14);
const hashes=[
 "3150a8ff61f0ad6ba2f9f9a9a1e61c931979952e856837653bc1876f02b6d86a",
 "378fcb8b16ed7474f9b45e604be777ae4938f9ea24e2389983e1157b618a1dfe",
 "5ce4a8917f5cd6d0c8801f4391e1f86d19dab2f5b6bbd4679c6bd7ca3fc96a01",
 "bfa5058ad11bb23d9d8053d20e32b2ff2f66b3e62b270cd76c2e64380de0ac15",
 "c73ba6c31aaa32c48c1d1a22440567c4936e12ba8be9235409de30cf64c0ebb0",
 "296c7e4612d0fd2d083bf24cf90d0d097ca8a6148aa8ef442e720c347813c66f",
 "f517af6dd3b75d5a327f7b5ddeae58d52e987a3231b173ba3628236879aa3789",
 "6ee9ca7acedc322cf27224ed03d944a8e5842056a28ba92a8795503add3f9a29",
 "56848f69ba3a121ced406571d2b33f6abfe12705326ae6e757aa0546dd2e70da"
];
const zone="SGR01",points=[...zones[zone].points,[2.63475,101+37/60+35.6/3600]].map(([latitude,longitude])=>({latitude,longitude}));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>[0,0,0,0];
const minute=s=>{assert.match(s,/^[012]\d:[0-5]\d$/);return parseInt(s)*60+Number(s.slice(-2))};
const score=(c,d)=>{for(let i=0;i<4;i++)c[i]+=+(Math.abs(d)<=i)};
const report=[];
for(const [i,sha] of hashes.entries()){
 const year=2018+i;
 const data=input(year===2018?"swarm/jakim27/SGR01-2018.json":year===2019?"swarm/jakim24/sgr19.json":
  year===2026?"0.5.0/additional/jakim/SGR01/2026.csv":"swarm/jakim/SGR01-"+year+".csv",sha);
 const rows=year<2020?JSON.parse(data).prayerTime:data.split("\n").slice(1);
 assert.equal(rows.length,(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000);
 const out={year,n:rows.length,base:keys.map(counts),trial:counts(),bounded:counts(),jpl:counts(),ephem:counts(),gained:0,lost:0,exactLost:0,later:0,impossible:0,press:0,pressGain:0};
 for(const [j,row] of rows.entries()){
  const day=new Date(Date.UTC(year,0,j+1)),date=day.toISOString().slice(0,10);
  if(year<2020)assert.equal(row.date,date.slice(-2)+"-"+"Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split(" ")[day.getUTCMonth()]+"-"+year);
  else assert.equal(row.split(",")[0],date);
  const target=(year<2020?keys.map(k=>row[k==="sunrise"?"syuruk":k].slice(0,5)):row.split(",").slice(1)).map(minute);
  const base=year===2022?zoneEvents({date,points}):historical({date,zone});
  keys.forEach((k,i)=>score(out.base[i],minute(base[k].time)-target[i]));
  const t=target[1],b=minute(base.sunrise.time);
  const w=minute(zoneEvents({date,points:[points[0]]}).sunrise.time)-2;
  const g=physical.get(date);
  const early=[0,1].map(k=>Math.min(g.east[k],g.south[k],g.west[k]));
  score(out.jpl,Math.floor(g.west[0])-2-t);
  score(out.ephem,Math.floor(g.west[1])-2-t);
  score(out.trial,w-t);
  score(out.bounded,Math.min(w,Math.floor(Math.min(...early)))-t);
  out.impossible+=+(t-1>Math.max(...early));
  out.later+=+(w>Math.max(...early));
  const hit=Math.abs(w-t)<=1,was=Math.abs(b-t)<=1;
  out.gained+=+(hit&&!was);
  out.lost+=+(!hit&&was);
  out.exactLost+=+(b===t&&w!==t);
  if(press.has(date)){out.press++;out.pressGain+=+(hit&&!was)}
 }
 assert.equal(out.base[1][1]+out.gained-out.lost,out.trial[1]);
 report.push(out);
}
writeFileSync("site/calendar/review/selangor-rise-only.json",JSON.stringify(report,null,2)+"\n");
