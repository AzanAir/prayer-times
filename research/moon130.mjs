import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {minute,readCalendar} from "./moonsighting-calendar.mjs";
import {createCatalogCalculator} from "../dist/index.js";

const json=f=>JSON.parse(readFileSync(f));
const root="site/calendar/review/";
const id="5ZFPR",year=2026;
const {keys,records}=json(root+"moon60.json");
const source=records.find(r=>r.id===id&&r.year===year);
const {days,sha256}=readCalendar("test-data/private/swarm/moon7",source,year,2);
assert.equal(sha256,source.sha256);
const csv=readFileSync("test-data/private/0.5.0/moonsighting/"+id+".csv","utf8");
const [header,...lines]=csv.trim().split(/\r?\n/);
assert.equal(header,["date",...keys,"subtractMinutes"].join(","));
assert.equal(lines.length,days.length);
const calc=createCatalogCalculator(json("../location-catalog/locations.json"));
const {summary,results}=json(root+"routes67.json");
const baseline=results.find(m=>m.method==="moonsighting").events;
const delta=days.map(({date,clocks},i)=>{
 const [day,...times]=lines[i].split(",");
 assert.equal(day,date);
 assert.equal(times.pop(),"0");
 assert.deepEqual(times.map(minute),clocks);
 const opts={method:"moonsighting",date};
 return [calc(id,opts),calc(id,{...opts,moonsightingProfile:"method-2"})].map(v=>keys.map((k,j)=>
  minute(v[k].time)+1440*v[k].dayOffset-clocks[j]));
});
const rows=keys.map((event,j)=>{
 const hits=n=>[0,1,2,3].map(t=>delta.filter(d=>Math.abs(d[n][j])<=t).length);
 const original=hits(0),explicit=hits(1);
 assert.equal(baseline[j].event,event);
 assert.deepEqual(original,baseline[j].localInput.hits);
 return {event,original,explicit,lostExact:delta.filter(([a,b])=>!a[j]&&b[j]).length,
 gainedExact:delta.filter(([a,b])=>a[j]&&!b[j]).length};
});
const before=summary.passing.localInput;
const pass=n=>Number(n*100>=days.length*99);
const after=before.map((v,t)=>v+rows.reduce((s,r)=>s+pass(r.explicit[t])-pass(r.original[t]),0));
const report={id,year,days:days.length,url:source.url,sha256,csv:createHash("sha256").update(csv).digest("hex"),rows,before,after};
writeFileSync(root+"moon130.json",JSON.stringify(report,null,2)+"\n");
console.log(rows.at(-1),before,after);
