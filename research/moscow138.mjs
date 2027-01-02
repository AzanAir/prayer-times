import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {revised} from "./moscow136-plan.mjs";
import {keys} from "./moscow110-plan.mjs";
const hash=x=>createHash("sha256").update(x).digest("hex");
const dir="test-data/private/swarm/moscow138/";
const plan=readFileSync(dir+"plan.json"),raw=readFileSync(dir+"days.json");
assert.equal(hash(plan),"a59a6fbac120203ae9e6c9362e3e800dc65670d2e557e04aa27578291524fbf7");
assert.equal(hash(raw),"89b496b66422eba0c4197227aa174e57f79bd620824f987045e219806b1a040f");
const rows=JSON.parse(plan),table=JSON.parse(raw);
assert.deepEqual(rows,revised(2019));
assert.deepEqual(rows.map(row=>row[0]),Object.keys(table).sort());
const worse=[];
const scores=keys.map((event,k)=>{
 const base=[0,0,0,0],candidate=[0,0,0,0];
 let improved=0;
 for(const [date,b,t] of rows){
  const x=b[k]-table[date][k],y=t[k]-table[date][k];
  if(Math.abs(y)>Math.abs(x))worse.push({date,event,x,y});
  if(Math.abs(y)<Math.abs(x))improved++;
  for(let n=0;n<=3;n++){
   base[n]+=Number(Math.abs(x)<=n);
   candidate[n]+=Number(Math.abs(y)<=n);
  }
 }
 return {event,base,candidate,improved};
});
const data={url:"https://www.dummo.ru/files/praytime2019.pdf",plan:hash(plan),source:hash(raw),days:rows.length,scores,worse};
writeFileSync("site/calendar/review/moscow138.json",JSON.stringify(data)+"\n");
