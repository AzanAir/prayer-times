import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {createCatalogCalculator} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";

const dir="test-data/private/swarm/qatar49/";
const review="site/calendar/review/";
const sha=data=>createHash("sha256").update(data).digest("hex");
const prev=JSON.parse(readFileSync(review+"qatar48.json"));
const orig=JSON.parse(readFileSync(review+"local47.json")).dohaModels.upward;
const {keys,point}=prev;
const calc=createCatalogCalculator([point]);
const source=readFileSync(dir+"rows.json");
const rows=JSON.parse(source);
const empty=()=>keys.map(()=>[0,0,0,0]);
const report={point,keys,rowsDigest:sha(source),months:[],days:rows.length,catalog:empty(),fixed:empty(),standard:empty(),fixedExactLosses:[],combined:empty()};
assert.equal(rows.length,58);
assert.equal(report.rowsDigest,"7ce93842a39b2119c54f316415f7be552911f898b0de68f967c4fa5aff782995");
for(const [month,file] of [[11,"Qaada"],[12,"Hijja"]]){
 const source="https://mail.qatarch.com/public/uploads/orginal/documents/"+month+"%29%20Dhul%20"+file+"%201446%20H.pdf";
 const part=rows.filter(([n])=>n===month);
 assert.equal(part.length,29);
 const m={month,start:part[0][1],end:part.at(-1)[1],source,digest:sha(readFileSync(dir+"q"+month+".pdf")),catalog:empty()};
 const hash=createHash("sha256");
 for(const [i,[,date,ref]] of part.entries()){
  assert.equal(date,new Date(Date.UTC(2025,3,29+(month-11)*29+i)).toISOString().slice(0,10));
  assert.ok(date<"2025-06-26");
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
   assert.ok(errors[2]<=errors[0]);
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
report.combinedDays=prev.all.days+orig.days+report.days;
assert.equal(report.combinedDays,(Date.parse("2026-12-09")-Date.parse("2025-04-29"))/86400000+1);
for(const [j,row] of report.catalog.entries())for(const [i,n] of row.entries())report.combined[j][i]=n+prev.all.catalog[j][i]+orig.trial[j][i];
writeFileSync(review+"qatar49.json",JSON.stringify(report,null,2)+"\n");
console.log(report);
