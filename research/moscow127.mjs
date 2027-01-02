import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateMoscowTimetableTrial as trial,calculatePrayerEvents as calc} from "../dist/index.js";
import {keys,point,times} from "./moscow110-plan.mjs";
const hash=b=>createHash("sha256").update(b).digest("hex");
const dir="test-data/private/swarm/",folder=dir+"moscow127/";
const prior=new Map(read(dir+"russia48/ru23.csv","utf8").trim().split("\n").map(line=>{
 const [date,...cells]=line.replaceAll(":","").split(",");return [date,cells];
}));
const ramadan=read(dir+"russia51/2024.txt","utf8").trim().split("\n");
assert.equal(ramadan[0],"0311");
for(let d=11;d<=31;d++)prior.set("2024-03-"+d,ramadan[d-10].split(" "));
const pins=["d362665a3bf160cb79182c9768855bcbc4b4d3be3623616512430c543e0adfbd","a0d6a7f0b23d694b1a3b8ed6ceec2b01ed934a54c9717b0b6c220888d4d04bd5"];
const empty=()=>[0,0,0,0],rows=[];
for(const [file,start,post] of [["feb23","2023-02",943],["mar23","2023-03",1036],["feb24","2024-02",2407],["mar24","2024-03",2508]]){
 const plan=read(folder+start.slice(0,4)+".json");
 assert.equal(hash(plan),pins[Number(start.slice(0,4))-2023]);
 const saved=JSON.parse(plan);
 const raw=read(folder+file+".txt","utf8");
 assert.equal(raw.trim(),read(folder+file+"-second.txt","utf8").trim());
 const lines=raw.trim().split("\n");
 assert.equal(lines.length,saved.filter(p=>p.date.startsWith(start)).length);
 const row={start,url:"https://t.me/DUM_RF/"+post,poster:hash(read(folder+file+".jpg")),source:hash(raw),plan:hash(plan),days:0,repeats:0,events:keys.map(key=>({key,point:empty(),raw:empty(),safe:empty(),max:0,worse:0}))};
 const output=[];
 for(const [i,l] of lines.entries()){
  const [day,...clocks]=l.split(" "),date=start+"-"+day;
  assert.equal(+day,i+1);assert.equal(clocks.length,6);
  if(prior.has(date)){assert.deepEqual(clocks,prior.get(date),date);row.repeats++;continue;}
  const p=saved.find(r=>r.date===date);
  const a=times(calc({...point,date})),b=times(trial({date})),c=times(trial({date,mode:"retain-close"}));
  assert.deepEqual([a,b,c],[p.base,p.raw,p.safe]);
  output.push([date,a,b,c]);
  row.days++;
  for(const [j,t] of clocks.entries()){
   assert.match(t,/^[0-2]\d[0-5]\d$/);
   const v=Number(t.slice(0,2))*60+Number(t.slice(2)),e=row.events[j];
   for(const [kind,x] of [["point",a],["raw",b],["safe",c]])for(let k=0;k<=3;k++)e[kind][k]+=+(Math.abs(x[j]-v)<=k);
   e.max=Math.max(e.max,Math.abs(c[j]-v));
   e.worse+=+(Math.abs(c[j]-v)>Math.abs(a[j]-v));
  }
 }
 rows.push({...row,digest:hash(JSON.stringify(output))});
}
for(const k of keys)console.log(k,["point","raw","safe"].map(m=>empty().map((_,i)=>rows.reduce((s,r)=>s+r.events.find(e=>e.key===k)[m][i],0))));
write("site/calendar/review/moscow127.json",JSON.stringify({keys,rows})+"\n");
