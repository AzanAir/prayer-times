// Aggregate only. The underlying provider responses stay in the local archive.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const load=p=>JSON.parse(readFileSync(process.argv[2]+"/"+p));
const {rows}=load("asia24/report.json"),isna=load("isna24/result.json");
const distance={};
assert.equal(new Set(rows.map(r=>r.id)).size,13);
const sum=a=>a.reduce((s,n)=>s+n,0);
for(const name of ["projected","guarded","conservative","fixed"]){
 distance[name]={};
 for(const region of ["asia","control"]){
  const group=rows.filter(r=>(r.region==="AS")===(region==="asia"));
  distance[name][region]={sites:group.map(r=>r.id),changes:[0,1,2,3].map(i=>["gain","loss"].map(k=>
   sum(group.map(r=>sum(r.cases[name].stats[i][k])))))};
 }
}
const twilight={};
for(const key of ["king","king2026","other"])twilight[key]=Object.fromEntries(["fajr","isha"].filter(k=>isna[key][k]).map(k=>[k,isna[key][k]]));
writeFileSync(new URL("../site/calendar/review/transfer-controls.json",import.meta.url),JSON.stringify({distance,twilight},null,2)+"\n");
