import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=key=>JSON.parse(readFileSync(new URL("../site/calendar/review/"+key+".json",import.meta.url)));
const {sites,summary,locations}=read("annual-clock-refresh");
const tolerance=read("tolerance");
test("annual comparison counts every sample once and keeps the frozen reference",()=>{
 assert.equal(locations,750);
 assert.equal(sites.length,17);
 assert.equal(new Set(sites.map(r=>r.num)).size,17);
 for(const [code,{archive,current}] of Object.entries(summary)){
  assert.deepEqual(archive,tolerance.regions[code]??tolerance.country[code]);
  const gain={world:1097,AS:365,OC:732,AU:732,GE:0,MN:365}[code];
  for(let i=0;i<6;i++){
   assert.equal(current[i][0],archive[i][0]);
   for(const k of [2,3,4])assert.equal(current[i][k]-archive[i][k],gain);
  }
 }
 assert.equal(summary.world.current[0][0],273587);
 assert.ok(summary.OC.current.every(row=>row[4]===10037&&row[0]===10220));
});
test("17 direct exports keep location identity and expose the 12 remaining clock discrepancies",()=>{
 const places=read("places").filter(r=>r.method==="diyanet");
 let changed=0;
 for(const r of sites){
  assert.ok(r.url.includes("/"+r.num+"/"));
  assert.equal(Object.values(r.revisions).reduce((a,b)=>a+b),2190);
  assert.equal(Object.values(r.noonCheck).reduce((a,b)=>a+b),365);
  if(r.revisions["60"]||r.revisions["-60"]){
   changed++;
   const prior=places.filter(p=>p.name===r.city);
   assert.equal(prior.length,1);
   assert.deepEqual(prior[0].events,r.archive.map(row=>row.slice(0,3)));
   assert.equal(r.noonCheck.local,365);
   assert.ok(r.current.every(row=>row[2]===365));
   assert.equal(r.hour,0);
  }else assert.deepEqual(r.current,r.archive);
 }
 assert.equal(changed,5);
 const nt=sites.find(r=>r.num===11324);
 assert.equal(nt.id,"ET9YU");
 assert.equal(nt.hour,183);
 assert.deepEqual(nt.noonCheck,{local:182,ahead:183,behind:0,other:0});
 assert.equal(sites.reduce((sum,r)=>sum+r.noonCheck.ahead+r.noonCheck.behind,0),4198);
});
test("intervals preserve all observations and never replace clock scores",()=>{
 const csv=readFileSync(new URL("../site/calendar/review/annual-intervals.csv",import.meta.url),"utf8").trim().split("\n").slice(1);
 const pairs=["fajr,sunrise","sunrise,dhuhr","dhuhr,asr","asr,maghrib","maghrib,isha","sunrise,maghrib"];
 const seen=new Map(),totals=pairs.map(()=>Array(5).fill(0));
 for(const line of csv){
  const [scope,id,start,end,...values]=line.split(",");
  if(scope!=="site")continue;
  const pair=pairs.indexOf(start+","+end);
  assert.ok(pair>=0);
  const keys=seen.get(id)??new Set();
  assert.ok(!keys.has(pair));
  keys.add(pair);seen.set(id,keys);
  const row=values.map(Number);
  assert.equal(row.length,5);
  assert.ok([259,308,365].includes(row[0]));
  assert.ok(row[1]>=0&&row[1]<=row[2]&&row[2]<=row[3]&&row[3]<=row[4]&&row[4]<=row[0]);
  row.forEach((value,k)=>totals[pair][k]+=value);
 }
 assert.equal(seen.size,750);
 for(const keys of seen.values())assert.equal(keys.size,6);
 assert.deepEqual(totals,summary.world.intervals);
 assert.deepEqual(summary.AS.intervals.map(row=>row[0]-row[4]),[321,0,0,0,200,0]);
 assert.ok(summary.OC.intervals.every(row=>row[4]===10220));
 assert.ok(summary.OC.current.every(row=>row[4]===10037));
 const mandorah=sites.find(r=>r.id==="ET9YU"),namir=sites.find(r=>r.id==="Z9DYF");
 assert.deepEqual(mandorah.offsetDays,[["2027-01-01","2027-04-03"],["2027-10-03","2027-12-31"]]);
 assert.ok(mandorah.intervals.every(row=>row[2]===365));
 assert.deepEqual(namir.outside,[[["2027-04-26","2027-08-17"]],[],[],[],[["2027-05-01","2027-08-14"]],[]]);
});
test("coordinate precision replays all six clocks and two distinct intervals",()=>{
 const {rows,grids}=read("coordinate-precision");
 assert.deepEqual(grids,[3600,600,100,60]);
 for(const scope of ["AS","OC","world"])for(const unit of grids){
  const r=rows[scope][unit],s=summary[scope];
  assert.deepEqual(r.map(x=>[x.n,...x.base]),[...s.current,s.intervals[0],s.intervals[4]]);
  for(const x of r)for(let k=0;k<=3;k++){
   assert.ok(x.gain[k]+x.loss[k]<=x.changed);
   assert.ok(x.loss[k]<=x.base[k]&&x.gain[k]<=x.n-x.base[k]);
  }
 }
 assert.equal(rows.world[60].slice(0,6).reduce((n,r)=>n+r.loss[3],0),699);
 assert.deepEqual(rows.Z9DYF[60].slice(6).map(r=>r.gain[3]),[108,75]);
 assert.ok(rows.Z9DYF[60].slice(0,6).every(r=>!r.gain[3]));
 assert.ok(rows["9QUML"][60].every(r=>!r.gain[3]));
 const edges=read("precision-edges");
 assert.equal(edges.length,10);
 for(const p of edges){
  assert.deepEqual(p.ephem.map(Math.sign),p.jpl.map(Math.sign));
  assert.deepEqual(p.physical,edges.find(r=>r.id===p.id.split("-")[0]+"-0").physical);
 }
 assert.equal(edges.find(r=>r.id==="Z9DYF-0").engine[0],159);
 assert.equal(edges.find(r=>r.id==="Z9DYF-60").engine[0],160);
});

test("the 19-file noon transition comparison preserves both clocks and all losses",()=>{
 const {tzdb,checked,runtime,samples,issues,followup,world}=read("clock-jumps");
 assert.equal(tzdb,"2026f");
 assert.equal(checked,85977);
 assert.deepEqual(runtime,[]);
 for(const version of ["archive","current"]){
  const row=samples.world[version];
  assert.equal(row.pairs,273587-750-2);
  assert.equal(row.gaps,2);
  assert.equal(row.changes,693);
  assert.equal(row.missed+row.different,0);
  assert.equal(row.unexpected,version==="archive"?13:5);
  assert.equal(issues.filter(v=>v.snapshot===version).length,row.unexpected);
  assert.equal(samples.AS[version].unexpected,0);
 }
 assert.equal(samples.OC.current.unexpected,2);
 assert.deepEqual(issues.filter(v=>v.snapshot==="current").map(v=>v.id+"/"+v.date).sort(),[
  "44QX8/2027-03-14","AX9N8/2027-03-14","AX9N8/2027-11-07","ET9YU/2027-04-04","ET9YU/2027-10-03"]);
 const win=followup.find(r=>r.num===9078),hav=followup.find(r=>r.num===15147);
 assert.deepEqual(hav.archive,hav.annual);
 assert.deepEqual(win.revisions,{"60":2190});
 assert.deepEqual(win.groups,{"0":127,"60":238});
 assert.deepEqual(hav.groups,{"0":72,"60":293});
 for(let i=0;i<6;i++)for(let j=2;j<=4;j++){
  assert.equal(win.annual[i][j],127);
  assert.equal(win.archive[i][j],238);
  assert.equal(hav.annual[i][j],72);
  assert.equal(world[i][j],summary.world.current[i][j]-111);
 }
});
