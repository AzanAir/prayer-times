import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateLondonTimetableTrial} from "../dist/index.js";

export function reviewLondon(visit=()=>{}){
const dir="test-data/private/swarm/";
const hashes={};
const read=name=>{
 const raw=readFileSync(dir+name);
 hashes[name.split("/").pop()]=createHash("sha256").update(raw).digest("hex");
 return raw.toString("utf8");
};
const old=JSON.parse(read("north46/months.json"));
const elm=JSON.parse(read("years47/london.json")).elm2026;
const december=read("../0.5.0/mwl/Southall%20UB2%205NS.csv").trim().split(/\r?\n/).slice(1);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const point={latitude:51.497428,longitude:-0.399292,timezone:"Europe/London"};
const officePoint={latitude:51.519439,longitude:-0.13607,timezone:"Europe/London"};
const minute=s=>{
 const [,h,m,ap]=s.match(/^(\d\d?):([0-5]\d)(?: (am|pm))?$/);
 return (ap?Number(h)%12+(ap==="pm"?12:0):Number(h))*60+Number(m);
};
const data=()=>({days:0,officeVsElm:Array(6).fill(0),southallVsElm:Array(6).fill(0),officeVsSouthall:Array(6).fill(0),mwl:keys.map(()=>[0,0,0,0]),trial:keys.map(()=>[0,0,0,0]),officeMwl:keys.map(()=>[0,0,0,0]),officeTrial:keys.map(()=>[0,0,0,0]),differences:[]});
const report={keys,hashes,point,officePoint,all:data(),months:[]};
const engine=createHash("sha256");
for(let n=1;n<=12;n++){
 const month="2026-"+String(n).padStart(2,"0");
 const off=JSON.parse(read("london51/office"+n+".json")).slice(2);
 const south=n===12?december:old[month]??[...read("london51/south"+n+".html").matchAll(/<tr\b[^>]*>(.*?)<\/tr>/gs)].slice(1).map(([,s])=>s.replace(/<[^>]+>/g," ").trim().split(/\s+/));
 const section={month,...data()};
 assert.equal(off.length,new Date(Date.UTC(2026,n,0)).getUTCDate());
 assert.equal(south.length,off.length);
 for(const [i,row] of off.entries()){
  const [date,f,s,d,a,,m,h]=elm[report.all.days],ref=[f,s,d,a,m,h];
  assert.equal(date,month+"-"+String(i+1).padStart(2,"0"));
  assert.equal(row[0],date.split("-").reverse().join("/"));
  assert.equal(row[1],new Date(date).toLocaleDateString("en-GB",{weekday:"long",timeZone:"UTC"}));
  const select=r=>[2,4,5,7,9,11].map(k=>minute(r[k]));
  const office=select(row);
  if(n!==12){
   assert.equal(south[i].length,13);
   assert.equal(south[i][0],row[1].slice(0,3));
   assert.equal(Number(south[i][1]),i+1);
  }else assert.ok(south[i].startsWith(date+","));
  const mosque=n===12?south[i].split(",").slice(1,7).map(minute):select(south[i]);
  visit({date,ref,office,mosque,fields:n===12?null:south[i].slice(2),keys});
  const mwl=calculatePrayerEvents({...point,date,method:"mwl"});
  const officeMwl=calculatePrayerEvents({...officePoint,date,method:"mwl"});
  const trial=calculateLondonTimetableTrial({date});
  engine.update([date,...keys.flatMap(k=>[mwl[k].utcMinute,trial[k].utcMinute,officeMwl[k].utcMinute])].join(",")+"\n");
  for(const g of [section,report.all]){
   g.days++;
   for(const [j,key] of keys.entries()){
    g.officeVsElm[j]+=+(office[j]===ref[j]);
    g.southallVsElm[j]+=+(mosque[j]===ref[j]);
    g.officeVsSouthall[j]+=+(office[j]===mosque[j]);
    if(office[j]!==ref[j]||mosque[j]!==ref[j])g.differences.push({date,key,office:office[j]-ref[j],southall:mosque[j]-ref[j]});
    for(const [name,e,target] of [["mwl",mwl[key],mosque],["trial",trial[key],mosque],["officeMwl",officeMwl[key],office],["officeTrial",trial[key],office]]){
     const err=Math.abs(minute(e.time)+1440*e.dayOffset-target[j]);
     for(let t=0;t<=3;t++)g[name][j][t]+=+(err<=t);
    }
   }
  }
 }
 report.months.push(section);
}
report.engine=engine.digest("hex");
return report;
}
if(import.meta.main){
const report=reviewLondon();
writeFileSync("site/calendar/review/london51.json",JSON.stringify(report,null,2)+"\n");
console.log(report.all.officeVsElm,report.all.southallVsElm,report.all.officeVsSouthall,report.all.mwl,report.all.trial,report.all.differences.length,report.all.differences.slice(0,4));
}
