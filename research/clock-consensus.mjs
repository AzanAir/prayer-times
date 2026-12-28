// Exclude the clock being tested. Never feed an inferred shift into an application.
import {createReadStream,writeFileSync} from "node:fs";
import {createInterface} from "node:readline";
import assert from "node:assert/strict";
import {byCode} from "./continent-groups.mjs";
const make=id=>({id,days:0,baseline:counts(),events:counts(),four:counts(),strict:counts(),plus:Array(6).fill(0),minus:Array(6).fill(0),lost:0,disputed:0});
function counts(){return Array.from({length:6},()=>[0,0,0])}
const regions=new Map(),places=new Map(),seen=new Set();
function add(score,value){
 score[0]++;score[1]+=+(value===0);score[2]+=+(Math.abs(value)<=1);
}
for await(const line of createInterface({input:createReadStream(process.argv[2])})){
 const {date,id,country,diff}=JSON.parse(line);
 const region=byCode[country];
 assert(region&&date.startsWith("2027-")&&diff.length===6&&diff.every(Number.isInteger));
 assert(!seen.has(id+date));seen.add(id+date);
 if(!places.has(id))places.set(id,{...make(id),country,region});
 const targets=[places.get(id)];
 for(const name of ["world",region]){
  if(!regions.has(name))regions.set(name,make(name));
  targets.push(regions.get(name));
 }
 const votes=diff.map(d=>Math.abs(Math.abs(d)-60)<=1?Math.sign(d):0);
 for(const r of targets){
  r.days++;
  r.disputed+=+(Math.max(...diff)-Math.min(...diff)>2);
  for(let i=0;i<6;i++){
   const other=votes.filter((_,k)=>k!==i);
   const shift=other.filter(v=>v===1).length>=3?60:other.filter(v=>v===-1).length>=3?-60:0;
   const four=shift&&other.filter(v=>v===Math.sign(shift)).length>=4?shift:0;
   const strict=shift&&other.every(v=>v===Math.sign(shift))?shift:0;
   add(r.baseline[i],diff[i]);
   add(r.events[i],diff[i]-shift);
   add(r.four[i],diff[i]-four);
   add(r.strict[i],diff[i]-strict);
   if(shift)r[shift>0?"plus":"minus"][i]++;
   r.lost+=+(Math.abs(diff[i])<=1&&Math.abs(diff[i]-shift)>1);
  }
 }
}
assert.equal(places.size,750);
assert.equal(seen.size,273587);
const affected=[...places.values()].filter(r=>r.plus.some(Boolean)||r.minus.some(Boolean));
for(const r of regions.values())console.log(r.id,r.days,r.disputed,r.events.map(e=>e[2]),r.strict.map(e=>e[2]),r.lost);
console.log(affected.length,affected.map(d=>d.country+"-"+d.id).join(" "));
writeFileSync(new URL("../site/calendar/review/clock-consensus.json",import.meta.url),
 JSON.stringify({regions:[...regions.values()],affected},null,2)+"\n");
