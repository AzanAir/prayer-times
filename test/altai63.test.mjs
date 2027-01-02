import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import {createHash} from "node:crypto";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
const load=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const r=load("altai63");
test("Altai 2026f both intervals are constant, with no switch applied to AP9XQ",()=>{
 assert.equal(r.zoneData.release,"2026f");
 assert.equal(r.zoneData.digest,"01b4a91cec5167ed48c11e8ab78f2048cead78ce94b0cafcad0ae8c5a3044d3d");
 for(const y of [2017,2025,2026,2027]){
  assert.deepEqual(r.zoneData.offsets["Asia/Ulaanbaatar"][y],{480:8760});
  assert.deepEqual(r.zoneData.offsets["Asia/Hovd"][y],{420:8760});
 }
 assert.ok(!load("verified-clocks").sites.some(s=>s.id===r.id));
 const hash=createHash("sha256");
 for(let i=0;i<365;i++){
  const date=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
  const a=calc({countryCode:"MN",latitude:46.37222,longitude:96.25833,timezone:"Asia/Ulaanbaatar",date,diyanetProfile:"world",polar:"seasonal"});
  hash.update([date,...r.keys.map(k=>a[k].utcMinute)].join(",")+"\n");
 }
 assert.equal(hash.digest("hex"),r.predictions);
});
test("Altai signed minute differences survive every month and both world profiles",()=>{
 const ref=load("altai-reference");
 assert.equal(r.months.length,12);
 for(const [j,row] of r.histogram.entries()){
  assert.equal(row[1],ref.alternate[j][1]);
  assert.equal(row.reduce((a,b)=>a+b),365);
  for(let bin=0;bin<3;bin++)assert.equal(row[bin],r.months.reduce((sum,m)=>sum+m.histogram[j][bin],0));
  for(const [i,m] of r.months.entries())assert.equal(m.histogram[j].reduce((a,b)=>a+b),new Date(Date.UTC(2027,i+1,0)).getUTCDate());
 }
 assert.equal(r.impact.length,12);
 for(const s of r.impact){
  const g=load("world62"+(s.tolerance===1?"":"-"+s.tolerance)).groups[s.scope];
  assert.deepEqual(g[s.model].hits,s.before);
  assert.equal(s.days,g.days);
  assert.deepEqual(s.after,s.before.map(n=>n+365));
  assert.deepEqual(s.ifInterpreted,g[s.model].below.map(n=>n-1));
  assert.ok(s.after.every(v=>v<=s.days));
 }
});
