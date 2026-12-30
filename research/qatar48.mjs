import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createCatalogCalculator,calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";

const dir="test-data/private/swarm/qatar48/";
const read=f=>readFileSync(dir+f);
const sha=data=>createHash("sha256").update(data).digest("hex");
const rows=JSON.parse(read("rows.json"));
const point={id:"NPZJS",latitude:25.251557,longitude:51.564826,timezone:"Asia/Qatar",countryCode:"QA"};
const calc=createCatalogCalculator([point]);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const empty=()=>keys.map(()=>[0,0,0,0]);
const stats=()=>({days:0,standard:empty(),fixedThree:empty(),catalog:empty(),lostVsStandard:empty(),lostVsFixed:empty(),misses:[]});
const report={point,keys,fixedExactLosses:[],rowsDigest:sha(read("rows.json")),months:[],all:stats()};
assert.equal(report.rowsDigest,"b25a09f083d090a297d9f7e0f549219637031ee852b9c90458ae992e3d4c6c35");
const prior=[["2025-06-26","2025-07-25"],["2025-11-22","2026-03-19"],["2026-04-18","2026-12-09"]];
const priorDays=prior.reduce((n,[a,b])=>n+1+(Date.parse(b)-Date.parse(a))/86400000,0);
assert.equal(priorDays,384);
const sources=[
 [2,"2025-07-26",29,"SAFAR"],
 [3,"2025-08-24",30,"3) RABIA I NEW BG AR 1447 OK"],
 [4,"2025-09-23",30,"4) RABIA II NEW BG AR 1447 OK"],
 [5,"2025-10-23",30,"5) JUMADA I NEW BG AR 1447 OK_compressed"],
 [10,"2026-03-20",29,"10) SHAWWAL NEW BG AR 1447 OK_compressed"]
];
const seen=new Set();
for(const [month,start,count,file] of sources){
 const chunk=rows.filter(([m])=>m===month);
 assert.equal(chunk.length,count);
 const source="https://mail.qatarch.com/public/uploads/orginal/documents/"+encodeURIComponent(file).replace(")","%29")+".pdf";
 const section={month,start,end:chunk.at(-1)[1],source,digest:sha(read("q"+month+".pdf")),...stats()};
 const hash=createHash("sha256");
 for(const [i,[,date,ref]] of chunk.entries()){
  assert.equal(new Date(Date.parse(start)+i*86400000).toISOString().slice(0,10),date);
  assert.ok(!seen.has(date)&&!prior.some(([a,b])=>date>=a&&date<=b));
  seen.add(date);
  assert.equal(ref.length,6);
  assert.ok(ref.every((v,j)=>Number.isInteger(v)&&v>=0&&v<1440&&(!j||v>ref[j-1])));
  assert.equal(ref[5]-ref[4],90);
  const input={method:"qatar",date};
  const base=calculatePrayerEvents({...point,...input});
  const fixed=calc(point.id,{...input,regionalProfile:"doha-evening"});
  const catalog=calc(point.id,input);
  const sunset=Math.ceil(new SolarTime(new Date(date),point).sunset*60)+180+2;
  const minute=e=>e.utcMinute-Date.parse(date)/60000+180;
  assert.equal(minute(catalog.maghrib),sunset);
  assert.equal(minute(catalog.isha),sunset+90);
  if(minute(fixed.maghrib)===ref[4]&&sunset!==ref[4])report.fixedExactLosses.push({date,minutes:sunset-ref[4]});
  hash.update([date,...keys.map(k=>catalog[k].utcMinute)].join(",")+"\n");
  for(const s of [section,report.all]){
   s.days++;
   for(const [j,key] of keys.entries()){
    if(j<4)assert.deepEqual(base[key],catalog[key]);
    const deltas=[base,fixed,catalog].map(e=>minute(e[key])-ref[j]);
    if(Math.abs(deltas[2])>1)s.misses.push({date,key,minutes:deltas[2]});
    for(let t=0;t<=3;t++){
     const [a,b,c]=deltas.map(v=>Math.abs(v)<=t);
     s.standard[j][t]+=+a;
     s.fixedThree[j][t]+=+b;
     s.catalog[j][t]+=+c;
     s.lostVsStandard[j][t]+=+(a&&!c);
     s.lostVsFixed[j][t]+=+(b&&!c);
    }
   }
  }
 }
 section.engine=hash.digest("hex");
 report.months.push(section);
}
assert.equal(seen.size,rows.length);
assert.equal(seen.size,148);
report.combinedDays=priorDays+seen.size;
writeFileSync("site/calendar/review/qatar48.json",JSON.stringify(report,null,2)+"\n");
console.log(report.all);
