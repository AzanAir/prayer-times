// Feed the 30 indexed QCH rows through stdin as [[ISO date, six printed clocks separated by spaces], ...].
// No reference clock values are written to the public report.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync,writeFileSync} from "node:fs";
import {createCatalogCalculator} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";

const dir="site/calendar/review/";
const {point,keys,combinedDays}=JSON.parse(readFileSync(dir+"qatar50.json"));
assert.equal(combinedDays,708);
const rows=JSON.parse(readFileSync(0,"utf8"));
const sha=s=>createHash("sha256").update(s).digest("hex");
const digest=sha(JSON.stringify(rows)+"\n");
assert.equal(digest,"a957f2c8707550daa73341ea8e95a520a6ccce88a47873f6ef8ffc7cc927f249");
const calc=createCatalogCalculator([point]);
const empty=()=>keys.map(()=>[0,0,0,0]);
const make=()=>({days:0,standard:empty(),fixed:empty(),upward:empty(),lost:empty(),worse:keys.map(()=>0)});
const total=make(),sameSeason=make(),predictions=[];
for(const [i,[date,line]] of rows.entries()){
 assert.equal(date,new Date(Date.UTC(2024,11,i+2)).toISOString().slice(0,10));
 const ref=line.split(" ").map((v,i)=>parseInt(v)*60+Number(v.slice(-2))+(i>=3?720:0));
 assert.equal(ref.length,6);
 assert.ok(ref.every((v,i)=>!i||ref[i-1]<v));
 assert.equal(ref[5]-ref[4],90);
 const options={date,method:"qatar"};
 const raw=calc(point.id,{...options,catalogProfile:"standard"});
 assert.deepEqual(calc(point.id,options),raw);
 const minutes=e=>keys.map(k=>e[k].utcMinute-Date.parse(date)/60000+180);
 const base=minutes(raw),fixed=minutes(calc(point.id,{...options,regionalProfile:"doha-evening"}));
 const sunset=Math.ceil(new SolarTime(new Date(date),point).sunset*60)+182;
 const candidate=[...base.slice(0,4),sunset,sunset+90];
 predictions.push([date,base,fixed,candidate]);
 for(const g of date>="2024-12-10"?[total,sameSeason]:[total]){
  g.days++;
  for(const [i,target] of ref.entries()){
   const a=Math.abs(base[i]-target),b=Math.abs(fixed[i]-target),c=Math.abs(candidate[i]-target);
   g.worse[i]+=+(c>a);
   for(let j=0;j<=3;j++){
    g.standard[i][j]+=+(a<=j);g.fixed[i][j]+=+(b<=j);g.upward[i][j]+=+(c<=j);
    g.lost[i][j]+=+(a<=j&&c>j);
   }
  }
 }
}
const report={point,keys,url:"https://www.qatarch.com/public/uploads/orginal/documents/6%29%20Jumada%20II%20wall%201446%20H.pdf",start:rows[0][0],end:rows.at(-1)[0],digest,engine:sha(JSON.stringify(predictions)),total,sameSeason};
writeFileSync(dir+"doha61.json",JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({total,sameSeason}));
