import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculateMoscowTimetableTrial} from "../dist/index.js";
const root="test-data/private/swarm/";
const raw=readFileSync(root+"moscow71aug/asr.csv","utf8");
const rows=raw.trim().split("\n").map(line=>line.split(","));
assert.equal(rows.length,124);
const months=[];
for(const [year,month] of [[2024,1],[2027,1],[2023,8],[2024,8]]){
 const winter=month===1;
 const file=winter?"moscow71/jan"+String(year).slice(-2)+".txt":"moscow71aug/"+year+".txt";
 const data=readFileSync(root+file);
 const study=JSON.parse(readFileSync("site/calendar/review/"+(winter?"winter71":"aug71")+".json"));
 assert.equal(createHash("sha256").update(data).digest("hex"),study.rows.find(r=>r.year===year).sha256);
 const clocks=data.toString().trim().split("\n");
 const scores=[[0,0,0,0],[0,0,0,0]],misses=[];
 let maxSeconds=0,disagree=0;
 for(let i=0;i<31;i++){
  const [date,instant]=rows.shift();
  assert.equal(date,new Date(Date.UTC(year,month-1,i+1)).toISOString().slice(0,10));
  const ref=clocks[i].split(" ")[winter?3:2];
  const target=60*Number(ref.slice(0,2))+Number(ref.slice(2));
  const minute=calculateMoscowTimetableTrial({date}).asr.utcMinute-Date.parse(date)/60000+180;
  const jpl=Math.round(Number(instant));
  maxSeconds=Math.max(maxSeconds,Math.abs(minute-Number(instant))*60);
  disagree+=+(minute!==jpl);
  for(const [k,value] of [minute,jpl].entries())for(let t=0;t<=3;t++)scores[k][t]+=+(Math.abs(value-target)<=t);
  if(Math.abs(minute-target)>1||Math.abs(jpl-target)>1)misses.push({date,library:minute-target,jpl:jpl-target});
 }
 months.push({year,month,scores,disagree,maxSeconds:+maxSeconds.toFixed(2),misses});
}
console.log(JSON.stringify(months));
writeFileSync("site/calendar/review/shadow71.json",JSON.stringify({months})+"\n");
