import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const {sites,unmatched}=JSON.parse(readFileSync(new URL("../site/calendar/review/ma45.json",import.meta.url)));
const pair=(model,n=1,field="hits",sample=sites)=>[1,4].map(i=>sample.reduce((s,r)=>s+r[model][i][field][n],0));

test("HCP station controls exclude Ifrane and the joint Rabat–Salé station",()=>{
 assert.deepEqual(unmatched,["إفران","الرباط - سلا"]);
 assert.equal(new Set(sites.map(r=>r.name)).size,21);
 assert.equal(sites.length,21);
 for(const r of sites){
  assert.equal(r.days,85);
  assert.deepEqual(r.ephem.map(h=>h[1]),[85,85]);
  assert.deepEqual(r.fit,[true,true]);
  assert.deepEqual(r.weekly.map(e=>e.hits[1]),Array(6).fill(85));
  for(const key of ["elevation","weekly","unguarded","interval"]){
   for(const i of [0,2,3,5])assert.deepEqual(r[key][i],r.base[i]);
  }
 }
 const extra=sites.filter(r=>["الداخلة","العيون"].includes(r.name));
 assert.deepEqual(pair("base",1,"hits",extra),[170,150]);
 assert.deepEqual(pair("weekly",1,"hits",extra),[170,170]);
});

test("Elevation alone and the rounding interval cannot replace the Morocco trial guard",()=>{
 assert.deepEqual(pair("base"),[589,1267]);
 assert.deepEqual(pair("elevation"),[1053,953]);
 assert.deepEqual(pair("elevation",1,"loss"),[182,709]);
 assert.deepEqual(pair("weekly"),[1785,1785]);
 assert.deepEqual(pair("weekly",0),[1388,1263]);
 assert.deepEqual(pair("weekly",0,"loss"),[0,0]);
 assert.deepEqual(pair("unguarded",0,"loss"),[1,65]);
 assert.deepEqual(pair("interval",0),[1585,1577]);
 assert.deepEqual(pair("interval",0,"loss"),[0,6]);
 assert.equal(sites.find(r=>r.name==="فاس").interval[4].loss[0],6);
});
