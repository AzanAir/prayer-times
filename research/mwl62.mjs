// Fixed Munich catalog point. Printed starts only. Keep the 2027 comparison separate.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
const file=readFileSync("test-data/private/swarm/mwl62/munich.json");
const digest=createHash("sha256").update(file).digest("hex");
assert.equal(digest,"1c8ece4a5b76ee234c56d7b56c760769605f8d8f85ecca40e70473010c6add5e");
const point={id:"3MXLP",latitude:48.152126,longitude:11.544467,timezone:"Europe/Berlin"};
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const counts=()=>keys.map(()=>[0,0,0,0]);
const options=["standard","hanafi","seventh","candidate"];
const group=id=>({id,days:0,scores:Object.fromEntries(options.map(name=>[name,{hits:counts(),loss:counts(),gain:counts(),range:keys.map(()=>[Infinity,-Infinity])}]))});
const months=[],annual=group("2027"),transfer=group("2028"),exceptions=[],exactLost=[];
const hash=createHash("sha256");
function minute(s){
 assert.match(s,/^(?:[01]\d|2[0-3]):[0-5]\d$/);
 return parseInt(s)*60+Number(s.slice(-2));
}
const holdout=readFileSync("test-data/private/swarm/mwl62/munich28.json");
const transferDigest=createHash("sha256").update(holdout).digest("hex");
assert.equal(transferDigest,"a1538fef47419f13db6250fd1008e6fe53d7e306a4b1157a7274449758b5a3e6");
const source=[...JSON.parse(file),...JSON.parse(holdout)];
assert.equal(source.length,25);
for(const [n,{name,values}] of source.entries()){
 const start=Date.UTC(2026,11+n,1);
 assert.equal(name,new Date(start).toLocaleDateString("de-DE",{timeZone:"UTC",year:"numeric",month:"long"}));
 assert.equal(values.length,new Date(Date.UTC(2026,12+n,0)).getUTCDate());
 const section=group(new Date(start).toISOString().slice(0,7));
 months.push(section);
 for(const [j,row] of values.entries()){
  const day=new Date(start+j*86400000),date=day.toISOString().slice(0,10);
  const label=["So","Mo","Di","Mi","Do","Fr","Sa"][day.getUTCDay()]+"., "+date.slice(8)+"."+date.slice(5,7)+".";
  assert.equal(row[0],label);
  const target=row.slice(1).map(minute);
  assert.equal(target.length,6);
  assert.ok(target.every((v,k)=>!k||v>target[k-1]),date);
  const clocks=(madhab,highLatitude)=>{
   const schedule=calculatePrayerEvents({...point,date,method:"mwl",madhab,highLatitude});
   return keys.map(k=>minute(schedule[k].time)+1440*schedule[k].dayOffset);
  };
  const standard=clocks("standard","angle"),hanafi=clocks("hanafi","angle"),seventh=clocks("hanafi","seventh");
  const candidate=seventh.map((v,i)=>v+[0,0,3,0,2,0][i]);
  hash.update(JSON.stringify([date,standard,hanafi,seventh,candidate]));
  const diff=candidate.map((v,i)=>v-target[i]);
  for(const [k,v] of diff.entries())if(v&&standard[k]===target[k])exactLost.push({date,key:keys[k],delta:v});
  if(diff.some(v=>Math.abs(v)>1))exceptions.push({date,diff});
  for(const sample of n?[n>12?transfer:annual,section]:[section]){
   sample.days++;
   for(const [method,list] of Object.entries({standard,hanafi,seventh,candidate})){
    const r=sample.scores[method];
    list.forEach((value,i)=>{
     const delta=value-target[i];
     r.range[i][0]=Math.min(r.range[i][0],delta);
     r.range[i][1]=Math.max(r.range[i][1],delta);
     for(let k=0;k<=3;k++){
      const before=Math.abs(standard[i]-target[i])<=k,after=Math.abs(delta)<=k;
      r.hits[i][k]+=+after;r.loss[i][k]+=+(before&&!after);r.gain[i][k]+=+(!before&&after);
     }
    });
   }
  }
 }
}
const data={keys,point,digest,url:"https://moschee-al-ummah.de/gebetszeiten",engine:hash.digest("hex"),months,annual,transfer,transferDigest,exceptions,exactLost};
writeFileSync("site/calendar/review/mwl62.json",JSON.stringify(data)+"\n");
for(const r of [transfer])for(const [method,s] of Object.entries(r.scores))console.log(r.id,method,s.hits.map(a=>a.join("/")).join(","),s.loss.map(a=>a.join("/")).join(","),s.range);
console.log(exceptions.length,exceptions.slice(0,5));
