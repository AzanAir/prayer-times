import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createCatalogCalculator} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";

const dir="test-data/private/swarm/qatar50/";
const review="site/calendar/review/";
const sha=data=>createHash("sha256").update(data).digest("hex");
const prev=JSON.parse(readFileSync(review+"qatar49.json"));

const {keys,point}=prev;
const calc=createCatalogCalculator([point]);
const source=readFileSync(dir+"rows.json");
const rows=JSON.parse(source);
const empty=()=>keys.map(()=>[0,0,0,0]);
const report={point,keys,rowsDigest:sha(source),months:[],days:rows.length,catalog:empty(),fixed:empty(),standard:empty(),worseThanStandard:[],fixedExactLosses:[],combined:empty()};
assert.equal(rows.length,118);
assert.equal(report.rowsDigest,"b5e568566ce62247678c5d018b474cf2ee25fca2a2ee133f0e2b079fa072cad1");
let day=0;
for(const [month,file] of [[7,"Rajab Wall 1446 H"],[8,"Shaban 1446 H"],[9,"Ramadan 1446 arab"],[10,"Shawwal 1446 H"]]){
 const source="https://mail.qatarch.com/public/uploads/orginal/documents/"+month+"%29%20"+encodeURIComponent(file)+".pdf";
 const part=rows.filter(([n])=>n===month);
 assert.equal(part.length,[30,29,29,30][month-7]);
 const m={month,start:part[0][1],end:part.at(-1)[1],source,digest:sha(readFileSync(dir+"q"+month+".pdf")),catalog:empty()};
 const hash=createHash("sha256");
 for(const [,date,ref] of part){
  assert.equal(date,new Date(Date.UTC(2025,0,++day)).toISOString().slice(0,10));
  assert.ok(date<"2025-04-29");
  assert.equal(ref.length,6);
  assert.ok(ref.every((v,j)=>Number.isInteger(v)&&v>=0&&v<1440&&(!j||v>ref[j-1])));
  assert.equal(ref[5]-ref[4],90);
  const input={method:"qatar",date};
  const base=calc(point.id,{...input,catalogProfile:"standard"});
  const fixed=calc(point.id,{...input,regionalProfile:"doha-evening"});
  const local=calc(point.id,input);
  const minute=e=>e.utcMinute-Date.parse(date)/60000+180;
  const sunset=Math.ceil(new SolarTime(new Date(date),point).sunset*60)+180+2;
  assert.equal(minute(local.maghrib),sunset);
  assert.equal(minute(local.isha),sunset+90);
  if(minute(fixed.maghrib)===ref[4]&&sunset!==ref[4])report.fixedExactLosses.push({date,minutes:sunset-ref[4]});
  hash.update([date,...keys.map(k=>local[k].utcMinute)].join(",")+"\n");
  for(const [j,key] of keys.entries()){
   if(j<4)assert.deepEqual(base[key],local[key]);
   const errors=[base,fixed,local].map(e=>Math.abs(minute(e[key])-ref[j]));
   if(errors[2]>errors[0])report.worseThanStandard.push({date,key,minutes:errors[2]});
   for(let t=0;t<=3;t++){
    const [a,b,c]=errors.map(v=>Number(v<=t));
    report.standard[j][t]+=a;
    report.fixed[j][t]+=b;
    report.catalog[j][t]+=c;
    m.catalog[j][t]+=c;
   }
  }
 }
 m.engine=hash.digest("hex");
 report.months.push(m);
}
report.combinedDays=prev.combinedDays+report.days;
assert.equal(report.combinedDays,(Date.parse("2026-12-09")-Date.parse("2025-01-01"))/86400000+1);
for(const [j,row] of report.catalog.entries())for(const [i,n] of row.entries())report.combined[j][i]=n+prev.combined[j][i];
// Two dated Ramadan samples are subsets. Never add them to the coverage denominator.
const file=readFileSync("test-data/private/swarm/local47/qatar.csv","utf8").trim().split(/\r?\n/).sort();
assert.equal(sha(file.join("\n")),JSON.parse(readFileSync(review+"doha-windows.json"))[0].sha256);
const ramadan2026=file.filter(line=>line.slice(0,10)>="2026-02-18"&&line.slice(0,10)<="2026-03-19").map(line=>{
 const [date,...clocks]=line.split(",");
 return [9,date,clocks.map(s=>parseInt(s)*60+Number(s.slice(-2)))];
});
report.ramadan=[];
for(const group of [rows.filter(([n])=>n===9),ramadan2026]){
 const result={start:group[0][1],days:group.length,catalogExact:0,fixedExact:0,fixedGains:0,fixedLosses:0};
 assert.equal(group.length,result.start==="2025-03-01"?29:30);
 for(const [i,[,date,ref]] of group.entries()){
  assert.equal(date,new Date(Date.parse(result.start)+i*86400000).toISOString().slice(0,10));
  assert.equal(ref[5]-ref[4],90);
  const errors=[undefined,"doha-evening"].map(regionalProfile=>{
   const e=calc(point.id,{method:"qatar",date,regionalProfile});
   assert.equal(e.isha.utcMinute-e.maghrib.utcMinute,90);
   return e.maghrib.utcMinute-Date.parse(date)/60000+180-ref[4];
  });
  assert.ok(errors.every(v=>Math.abs(v)<=1));
  const [a,b]=errors.map(v=>v===0);
  result.catalogExact+=+a;
  result.fixedExact+=+b;
  result.fixedGains+=+(!a&&b);
  result.fixedLosses+=+(a&&!b);
 }
 report.ramadan.push(result);
}
writeFileSync(review+"qatar50.json",JSON.stringify(report,null,2)+"\n");
console.log(report);
