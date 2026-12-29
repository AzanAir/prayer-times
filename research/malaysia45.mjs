// One-year backward check of the WLY02 rule. Preserve the printed column order.
import {readFileSync as read, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateJakimHistoricalZone,calculateJakimZoneEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
const path="test-data/private/swarm/malaysia45/";
const digest=name=>createHash("sha256").update(read(path+name)).digest("hex");
const pdf=digest("wly18.pdf");
assert.equal(pdf,"6e2817b321b9d3d931cb0546fc469649911f9b5ba4b61acb088dafba1980569b");
assert.equal(digest("labuan.csv"),"ba219cfc963105ddb23f3f8fabb9bd8b58db274143b2231dae92421ecd9b8499");
const points=JSON.parse(read("site/calendar/review/zones.json")).WLY02.points.map(([latitude,longitude])=>({latitude,longitude}));
const ephem=JSON.parse(read(path+"ephem.json"));
const rows=read(path+"labuan.csv","utf8").trim().split("\n");
assert.equal(rows.length,365);
assert.equal(ephem.length,365);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0,0,0]);
const result={year:2018,zone:"WLY02",pdf,keys,
 url:"https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/Labuan/JADUAL-WAKTU-SOLAT-LBN-2018.pdf#page=9",
 literal:empty(),unaffected:empty(),augustHypothesis:empty(),independent:empty(),solarAgreement:empty()};
function score(out,estimate,ref){
 assert.equal(ref.length,6);
 for(const [j,t] of ref.entries()){
  assert.ok(Number.isInteger(t)&&Number.isInteger(estimate[j]));
  out[j][0]++;
  for(let n=0;n<4;n++)out[j][n+1]+=+(Math.abs(estimate[j]-t)<=n);
 }
}
const mins=t=>parseInt(t)*60+Number(t.slice(-2));
const hash=createHash("sha256");
for(const [i,line] of rows.entries()){
 const [date,...cells]=line.split(",");
 const start=Date.UTC(2018,0,i+1);
 assert.equal(Date.parse(date),start);
 assert.equal(cells.length,7);
 const august=date.startsWith("2018-08");
 const times=cells.map(mins);
 const event=calculateJakimZoneEvents({date,points});
 const dawn=Math.max(...points.map(p=>Math.ceil(Math.floor(new SolarTime(new Date(start),p).hourAngle(-20,false)*3600)/60)))+480;
 const predicted=[dawn,...keys.slice(1).map(k=>mins(event[k].time))];
 const printed=times.slice(1).map((t,j)=>t+(j>=3?720:0));
 score(result.literal,predicted,printed);
 score(result.solarAgreement,predicted,ephem[i]);
 if(august){
  assert.equal(times[5],times[6]);
  assert.ok(times[2]>=720&&times[3]<240);
  const hypothetical=times.slice(0,6).map((t,j)=>t+(j>=3?720:0));
  score(result.augustHypothesis,predicted,hypothetical);
 }else{
  const supported=calculateJakimHistoricalZone({date,zone:"WLY02"});
  assert.deepEqual(keys.map(k=>mins(supported[k].time)),predicted);
  hash.update(date+" "+predicted.join(",")+"\n");
  assert.equal(times[1]-times[0],10);
  assert.ok(printed.every((t,j)=>j===0||printed[j-1]<t));
  score(result.unaffected,predicted,printed);
  score(result.independent,ephem[i],printed);
 }
}
result.digest=hash.digest("hex");
writeFileSync("site/calendar/review/malaysia45.json",JSON.stringify(result,null,2)+"\n");
