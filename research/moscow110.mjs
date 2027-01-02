import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {predict,keys,times} from "./moscow110-plan.mjs";
import {calculateMoscowTimetableTrial as trial} from "../dist/index.js";
const hash=b=>createHash("sha256").update(b).digest("hex");
const hashes={};
function source(name){
 const b=read("test-data/private/swarm/"+name);
 hashes[name]=hash(b);
 return b.toString().trim();
}
source("moscow58/may23.jpg");source("russia51/may24.jpg");
const text=source("moscow110/first.txt");
assert.equal(text,source("moscow110/second.txt"));
assert.equal(hash(text+"\n"),"e1cbe41735ce172097909821d517e5cbec23075aad518e257ee3e3c1c5b51196");
const raw=source("russia51/2024.txt");
assert.equal(hashes["russia51/2024.txt"],"0c6526e737b1d151a05df2bd4824b6414ba10eb6510e9529e145a46aace8da55");
const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(-2));
const rows=[];
for(const year of [2023,2024]){
 const lines=year===2023?text.split("\n"):raw.split("\n0501\n")[1].split("\n0701\n")[0].split("\n");
 assert.equal(lines.length,31);
 const expected=JSON.parse(source("moscow110/"+year+".json"));
 const output=[];
 const row={year,url:"https://t.me/DUM_RF/"+(year===2023?1304:2800),events:keys.map(key=>({key,point:[0,0,0,0],first:[0,0,0,0],model:[0,0,0,0],safe:[0,0,0,0],worse:[],max:0}))};
 for(const [i,line] of lines.entries()){
  const date=year+"-05-"+String(i+1).padStart(2,"0"),cells=line.split(" ");
  if(year===2023)assert.equal(cells.shift(),date);
  const ref=cells.map(minutes);
  assert.equal(ref.length,6);
  assert.ok(ref.every((v,i)=>!i||v>ref[i-1]));
  const {base:point,raw:first}=predict(date);
  assert.deepEqual(predict(date),expected[i]);
  const model=predict(date,118).raw;
  const safe=model.map((v,k)=>Math.abs(v-point[k])<=1?point[k]:v);
  assert.deepEqual(times(trial({date})),model);
  assert.deepEqual(times(trial({date,mode:"retain-close"})),safe);
  output.push([model,safe]);
  for(const [k,e] of row.events.entries()){
   for(const [mode,values] of Object.entries({point,first,model,safe}))for(let t=0;t<=3;t++)e[mode][t]+=+(Math.abs(values[k]-ref[k])<=t);
   const delta=Math.abs(safe[k]-ref[k]);
   e.max=Math.max(e.max,delta);
   if(delta>Math.abs(point[k]-ref[k]))e.worse.push({date,delta});
  }
 }
 console.log(year,row.events.map(e=>[e.key,e.point[3],e.first[3],e.safe[3],e.max,e.worse.length]));
 row.digest=hash(JSON.stringify(output));
 rows.push(row);
}
assert.equal(hashes["moscow110/2023.json"],"e10d4968be3688c6828e79b2ec8683856193c4edbeba9be709f7fe952570dcee");
assert.equal(hashes["moscow110/2024.json"],"7831685b03743753627f9d5902d740430319a9c94d70c6fb7c326ed913087d3e");
write("site/calendar/review/moscow110.json",JSON.stringify({keys,hashes,rows},null,2)+"\n");
