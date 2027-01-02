import {test} from "node:test";
import assert from "node:assert/strict";
import {grid,ceiling} from "../research/gulf144-model.mjs";
import prior from "../site/calendar/review/gulf48.json" with {type:"json"};
import report from "../site/calendar/review/gulf144.json" with {type:"json"};
test("Daily common shift bound includes touching intervals and never excludes a feasible score",()=>{
 assert.equal(ceiling([[-3,3,0,0,0,0]],3).hits,1);
 assert.equal(ceiling([[-4,3,0,0,0,0]],3).hits,0);
 for(let t=1;t<=3;t++)for(let seed=0;seed<25;seed++){
  const a=[0,1].map(day=>Array.from({length:6},(_,k)=>((seed+day+3)*(k+5))%11-5));
  let best=0;
  for(let x=-8;x<=8;x++)for(let y=-8;y<=8;y++){
   const worst=Math.min(...a[0].map((v,k)=>Number(Math.abs(v+x)<=t)+Number(Math.abs(a[1][k]+y)<=t)));
   best=Math.max(best,worst);
  }
  assert.ok(best<=ceiling(a,t).hits);
 }
});
test("Gulf controls retain all city-days and fail the weakest-event target even with a daily shift",()=>{
 assert.equal(report.kind,"contrast");
 assert.deepEqual(report.sites.map(s=>s.id),prior.sites.map(s=>s.id));
 assert.equal(report.sites.reduce((n,s)=>n+s.days,0),894);
 for(const [i,s] of report.sites.entries()){
  const original=prior.sites[i],points=grid(original);
  assert.equal(new Set(points.map(p=>JSON.stringify(p))).size,25);
  assert.equal(original.days,s.days);
  assert.equal(s.required,Math.ceil(99*s.days/100));
  for(const [j,l] of s.limits.entries()){
   assert.deepEqual(l.base,original.counts.map(r=>r[j+1]));
   assert.ok(l.bestFixed<=Math.min(...l.bestByEvent));
   assert.ok(l.joint>=Math.max(l.bestFixed,l.shift.hits)&&l.joint<s.required);
   assert.equal(l.shift.hits,s.days-Math.ceil(l.shift.losses/l.shift.subset.length));
  }
 }
 assert.deepEqual(report.sites.map(s=>s.limits[2].joint),[13,30,16,339,345,2,2,2,2,2,2]);
});
