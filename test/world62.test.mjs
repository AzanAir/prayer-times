import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=name=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
const {groups:g,exceptions,keys,year}=read("world62");
const fail=(site,variant)=>site[variant].some(n=>n*100<99*site.days);

test("Independent world comparison keeps non-German city-event failures and partial years visible",()=>{
 assert.equal(year,2027);
 assert.deepEqual(keys,["fajr","sunrise","dhuhr","asr","maghrib","isha"]);
 assert.deepEqual([g.world.sites,g.world.full,g.world.days,g.DE.sites],[750,748,273587,39]);
 assert.deepEqual([g.outsideDE.sites,g.outsideDE.full,g.outsideDE.days],[711,709,259352]);
 assert.deepEqual(exceptions.filter(s=>s.days<365).map(p=>p.days).sort(),[259,308]);
 for(const variant of ["printed","reviewed","moving"]){
  const outside=exceptions.filter(r=>r.code!=="DE"&&r.days===365);
  const a=g.outsideDE[variant];
  assert.equal(a.failedSites,outside.filter(r=>fail(r,variant)).length);
  for(let i=0;i<6;i++){
   assert.equal(a.below[i],outside.filter(r=>r[variant][i]<362).length);
   assert.equal(a.hits[i]+g.DE[variant].hits[i],g.world[variant].hits[i]);
  }
 }
 for(const [variant,n,sites] of [["reviewed",77,39],["moving",68,34]]){
  assert.equal(g.outsideDE[variant].below.reduce((a,b)=>a+b),n);
  assert.equal(g.outsideDE[variant].failedSites,sites);
 }
});

test("Asia separates the Altai hour signal from four missed Isha events at each Kazakh site",()=>{
 const asia=exceptions.filter(r=>r.region==="AS"&&fail(r,"moving"));
 assert.deepEqual(asia.map(s=>s.id).sort(),["AP9XQ","BUN4C","SHJ5L","SXHWY"]);
 assert.equal(asia.find(s=>s.id==="AP9XQ").unresolvedHour,365);
 for(const s of asia.filter(r=>r.code==="KZ")){
  assert.equal(s.moving[5],361);
  assert.equal(s.unresolvedHour,0);
 }
 assert.equal(asia.find(s=>s.id==="SXHWY").unresolvedHour,0);
 assert.equal(g.AS.reviewed.failedSites,9);
 assert.equal(g.AS.moving.failedSites,4);
 assert.equal(g.OC.days,10220);
 assert.ok(g.OC.printed.failedSites>0);
 assert.equal(g.OC.reviewed.failedSites,0);
 assert.ok(g.OC.reviewed.hits.every(n=>n===10220));
 assert.deepEqual(exceptions.filter(r=>r.corrected).map(r=>r.id).sort(),read("verified-clocks").sites.map(s=>s.id).sort());
});

test("Including all readable cells exposes the full Inuvik Fajr series but not two missing Maghrib series",()=>{
 const {extended,completePairs}=read("world62");
 assert.equal(extended.length,2);
 const previous=read("polar-cells").sites;
 for(const r of extended){
  const before=previous.find(s=>s.id===r.id);
  assert.deepEqual(r.days,before.original.all.map(c=>c[0]));
  assert.deepEqual(r.reviewed,before.original.all.map(c=>c[2]));
  assert.deepEqual(r.moving,before.direct.all.map(c=>c[2]));
 }
 assert.equal(extended.find(r=>r.id==="ETBMX").moving[0],347);
 assert.deepEqual(completePairs.outsideDE,{n:4264,missing:2,printed:154,reviewed:78,moving:69});
 assert.deepEqual(completePairs.world,{n:4498,missing:2,printed:156,reviewed:80,moving:71});
});

test("Two and three minute replays keep fixed regional denominators and separate clock decisions",()=>{
 const one=read("world62"),two=read("world62-2"),three=read("world62-3");
 for(const [prev,current] of [[one,two],[two,three]]){
  assert.deepEqual(Object.keys(current.groups),Object.keys(one.groups));
  for(const [region,r] of Object.entries(current.groups)){
   const earlier=prev.groups[region];
   for(const field of ["sites","full","days","corrected","unresolvedHour"])assert.equal(r[field],earlier[field]);
   const pairs=current.completePairs[region];
   assert.equal(pairs.n+pairs.missing,6*r.sites);
   for(const v of ["printed","reviewed","moving"]){
    for(let i=0;i<6;i++){
     assert.ok(r[v].hits[i]>=earlier[v].hits[i]);
     assert.ok(r[v].below[i]<=earlier[v].below[i]);
    }
    assert.equal(pairs[v],r[v].below.reduce((a,b)=>a+b)+(pairs.missing?1:0));
   }
  }
  for(const field of ["n","missing","printed","reviewed","moving"]){
   const sum=["AS","OC","EU","AF","NA","SA"].reduce((n,k)=>n+current.completePairs[k][field],0);
   assert.equal(sum,current.completePairs.world[field]);
   assert.equal(sum-current.completePairs.DE[field],current.completePairs.outsideDE[field]);
  }
 }
 assert.equal(two.completePairs.world.reviewed,41);
 assert.equal(two.completePairs.world.moving,32);
 assert.equal(three.completePairs.world.reviewed,34);
 assert.equal(three.completePairs.world.moving,26);
 assert.equal(three.completePairs.outsideDE.reviewed,32);
 assert.equal(three.completePairs.outsideDE.moving,24);
 assert.equal(three.completePairs.OC.reviewed,0);
 assert.equal(three.completePairs.AS.reviewed,14);
 assert.equal(three.completePairs.AS.moving,6);
 assert.deepEqual(three.exceptions.filter(s=>s.region==="AS"&&fail(s,"moving")).map(s=>s.id),["AP9XQ"]);
 assert.equal(three.extended.find(r=>r.id==="ETBMX").moving[0],360);
});
