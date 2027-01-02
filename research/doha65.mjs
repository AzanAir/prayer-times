// Feed the 29 indexed QCH rows through stdin as [[ISO date, six printed clocks separated by spaces], ...].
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
assert.equal(digest,"3dcc2c7d431d7bd63611b64783f21d8dc787392006fa3aa8dd0bc090b35fea62");
const calc=createCatalogCalculator([point]);
const empty=()=>keys.map(()=>[0,0,0,0]);
const make=()=>({days:0,standard:empty(),fixed:empty(),upward:empty(),lost:empty(),worse:keys.map(()=>0)});
const total=make(),predictions=[],vsFixed={gain:0,loss:0};
assert.equal(rows.length,29);
for(const [i,[date,line]] of rows.entries()){
 assert.equal(date,new Date(Date.UTC(2022,6,i+30)).toISOString().slice(0,10));
 assert.match(line,/^([1-9]|1[0-2]):[0-5]\d( (?:[1-9]|1[0-2]):[0-5]\d){5}$/);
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
 total.days++;
 vsFixed.gain+=+(candidate[4]===ref[4]&&fixed[4]!==ref[4]);
 vsFixed.loss+=+(candidate[4]!==ref[4]&&fixed[4]===ref[4]);
 for(const [i,target] of ref.entries()){
  const a=Math.abs(base[i]-target),b=Math.abs(fixed[i]-target),c=Math.abs(candidate[i]-target);
  total.worse[i]+=+(c>a);
  for(let j=0;j<=3;j++){
   total.standard[i][j]+=+(a<=j);total.fixed[i][j]+=+(b<=j);total.upward[i][j]+=+(c<=j);
   total.lost[i][j]+=+(a<=j&&c>j);
  }
 }
}
const report={point,keys,url:"https://www.qatarch.com/public/uploads/orginal/documents/1%29%20Al%20Moharram%20Wall%201444.pdf",start:rows[0][0],end:rows.at(-1)[0],digest,engine:sha(JSON.stringify(predictions)),total,vsFixed};
writeFileSync(dir+"doha65.json",JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({total,vsFixed}));
