// Aggregate the private comparisons without distributing source rows.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const read=name=>JSON.parse(readFileSync(process.argv[2]+"/"+name+".json"));
const rows=read("isna21/detail");
const scores=read("isna21/result");
const groups={king2026:[],prior:[],other:[]};
const calendar=new Map();
const seen=new Set();
for(const row of rows){
 const {site,date,d}=row;
 assert.ok(!seen.has(site+date));seen.add(site+date);
 groups[site!=="king"?"other":date.startsWith("2026")?"king2026":"prior"].push(row);
 if(site==="king"){
  const day=date.slice(5);
  if(!calendar.has(day))calendar.set(day,[]);
  calendar.get(day).push(d);
 }
}
const models={};
for(const [group,items] of Object.entries(groups)){
 models[group]={};
 for(const name of ["baseline","noon","event","fao"]){
  const hits=[0,1,2,3].map(n=>items.filter(({d,p})=>Math.abs(p[name]-d)<=n).length);
  assert.deepEqual(hits,scores[group][name].hits);
  models[group][name]={days:items.length,hits};
 }
}
const bound=[0,1,2,3].map(n=>[...calendar.values()].reduce((total,values)=>
 total+Math.max(...values.map(t=>values.filter(x=>x>=t&&x<=t+2*n).length)),0));
assert.deepEqual(bound,read("isna21/bounds").monthDay.bound);
const selangor=read("jakim21/engine");
const result={models,bound,selangor};
writeFileSync(new URL("../site/calendar/review/solar-controls.json",import.meta.url),JSON.stringify(result,null,2)+"\n");
