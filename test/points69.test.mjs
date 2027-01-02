import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const {data,proof}=read("points69");
test("Paired INM and Malaysian archive runs preserve original coordinates and every denominator",()=>{
 assert.equal(proof.length,32);
 assert.equal(new Set(proof.map(r=>r.id+r.year)).size,32);
 assert.deepEqual(proof.filter(r=>r.id!==r.sourceCode).map(r=>[r.year,r.id,r.sourceCode]),[[2027,"SGR01","SGR03"]]);
 for(const [id,rows] of Object.entries(data)){
  const tn=id.startsWith("tunisia"),year=Number(id.slice(-4));
  const sources=proof.filter(r=>r.year===year&&r.id.startsWith("INM")===tn);
  assert.equal(sources.length,tn?8:12);
  if(year===2026)assert.deepEqual(rows.map(r=>[r.n,...r.base]),read("tolerance").methods[id.slice(0,-4)]);
  for(const [i,row] of rows.entries()){
   assert.equal(row.n,tn?(i===4?68:40):4380);
   assert.equal(row.selected[3],row.n);
   assert.equal(row.worse,0);
   assert.deepEqual(row.lost,[0,0,0,0]);
   assert.equal(row.full[1],row.n);
   assert.equal(row.fullWorse,row.fullLost[0]);
   for(const k of ["base","selected","full","lost","fullLost"]){
    for(let t=0;t<=3;t++)assert.equal(row[k][t],sources.reduce((n,r)=>n+r.local[i][k][t],0));
   }
   for(const s of sources){
    assert.equal(s.local[i].key,row.key);
    if(tn?s.id!=="INM Gafsa":!["KTN01","KTN02"].includes(s.id)||i!==5)
     assert.deepEqual(s.local[i].base,s.local[i].selected);
   }
  }
 }
});
test("Full Malaysian zone schedules gain within one minute at a cost in exact matches",()=>{
 for(const [key,expected] of [["jakim2026",590],["jakim2027",703],["tunisia2026",0]]){
  assert.equal(data[key].reduce((n,r)=>n+r.fullLost[0],0),expected);
  assert.ok(data[key].every(r=>!r.fullLost[1]));
 }
 assert.deepEqual(data.tunisia2026.map(r=>r.selected[1]),[39,40,40,40,67,40]);
});
