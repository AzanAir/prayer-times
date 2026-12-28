import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { calculateDiyanetEstimate as calc, calculateDiyanetReturnTrial as autumn, calculateDiyanetWeekTrial as trial } from "../dist/index.js";
const file=name=>readFileSync(new URL("../site/"+name,import.meta.url),"utf8");
const browser=runInNewContext(file("engine.js")+"\nAzanAir");
const p={latitude:51.50059,longitude:71.43529,timezone:"Asia/Almaty",countryCode:"KZ"};
const base=date=>calc({...p,date,diyanetProfile:"world",polar:"seasonal"});
const date="2027-06-05";
function sample(am,pm,common=0){
 return Array.from({length:7},(_,i)=>{
  const d="2027-05-"+(24+i),v=base(d);
  const hh=(key,adjust)=>new Date((v[key].utcMinute+300+adjust+common)*60000).toISOString().slice(11,16);
  return {date:d,fajr:hh("fajr",-am),sunrise:hh("sunrise",0),maghrib:hh("maghrib",0),isha:hh("isha",pm)};
 });
}
test("Seven-day comparison isolates twilight and leaves civil clock changes alone",()=>{
 const b=base(date);
 for(const observations of [sample(0,0),sample(0,0,60),sample(5,5,60),sample(4,0),sample(-4,4)])
  assert.deepEqual(trial({...p,date,observations}),b);
 for(const n of [6,-6]){
  const observations=sample(n,n);
  const r=trial({...p,date,observations});
  assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateDiyanetWeekTrial({...p,date,observations}))),r);
  for(const key of ["sunrise","dhuhr","asr","maghrib"])assert.deepEqual(r[key],b[key]);
  assert.equal(r.fajr.utcMinute-b.fajr.utcMinute,-n);
  assert.deepEqual(r.imsak,r.fajr);
  assert.equal(r.isha.utcMinute-b.isha.utcMinute,n);
  assert.ok(r.fajr.estimated&&r.isha.estimated);
  assert.deepEqual(base(date),b);
 }
});
test("Reject missing, disordered, future and malformed input and out-of-season dates",()=>{
 const observations=sample(4,4);
 for(const extra of [{date:"2027-05-30"},{date:"2027-07-22"},{date:"2028-06-05"},
  {observations:observations.slice(1)},{observations:[...observations].reverse()},
  {observations:sample(18,18)},{observations:Array(7)},
  ...["24:00","03:60",null,"7:45","12:00"].map(fajr=>({observations:[{...observations[0],fajr},...observations.slice(1)]}))])
  assert.throws(()=>trial({...p,date,observations,...extra}),RangeError);
});
test("Forecast counts exclude the observation week and do not pool overlapping weeks",()=>{
 const {sources,trials}=JSON.parse(file("calendar/review/twilight-week.json"));
 assert.equal(Object.keys(sources).length,5);
 assert.ok(Object.values(sources).every(r=>r.identical===2190&&r.days===365));
 const [initial,main]=trials;
 assert.equal(initial.selected.W4RQX.clocks[1].loss[1],7);
 assert.deepEqual(trials.slice(1).map(t=>t.groups.world.days),[16123,14570,13052,11609]);
 assert.deepEqual(main.groups.world.clocks.map(c=>c.gain),[[337,457,458,376],[295,451,370,344]]);
 assert.deepEqual(main.groups.AS.clocks.map(c=>c.gain[1]),[75,75]);
 assert.equal(main.selected.Z9DYF.changed,0);
 for(const r of trials.slice(1)){
  assert.equal(r.groups.world.sites+r.excluded.length,223);
  assert.equal(r.groups.world.missing,163);
  for(const g of Object.values(r.groups))for(const c of g.clocks){
   assert.deepEqual(c.loss,[0,0,0,0]);
   assert.deepEqual(c.base.map((n,i)=>n+c.gain[i]),c.trial);
  }
  for(const g of Object.values(r.selected)){
   assert.equal(Date.parse(g.test)-Date.parse(g.start),7*86400000);
   assert.equal((Date.parse(g.end)-Date.parse(g.test))/86400000+1,g.days+g.missing);
  }
 }
});
test("Return forecast applies only after the missing period and rejoins the default",()=>{
 const observations=sample(6,6);
 for(const d of ["2027-07-22","2027-08-03","2027-12-01"]){
  const opts={...p,date:d,observations};
  const r=autumn(opts),b=base(d);
  assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateDiyanetReturnTrial(opts))),r);
  assert.deepEqual(autumn({...opts,observations:sample(0,0)}),b);
  assert.deepEqual(autumn({...opts,observations:sample(6,6,60)}),b);
  assert.deepEqual(r.fajr,r.imsak);
  for(const key of ["sunrise","dhuhr","asr","maghrib"])assert.deepEqual(r[key],b[key]);
  if(d==="2027-07-22"){
   assert.ok(r.fajr.utcMinute<b.fajr.utcMinute);
   assert.ok(r.isha.utcMinute>b.isha.utcMinute);
  }
  if(d==="2027-12-01")assert.deepEqual(r,b);
  assert.deepEqual(base(d),b);
 }
 for(const extra of [{date:"2027-07-20"},{date:"2028-07-22"},{latitude:60},{latitude:-51},
  {observations:[]},{observations:[...observations].reverse()},{observations:sample(18,18)}])
  assert.throws(()=>autumn({...p,date:"2027-07-22",observations,...extra}),RangeError);
});
test("Return study keeps out-of-scope controls and printed clock reconstruction separate",()=>{
 const trials=JSON.parse(file("calendar/review/return-global.json"));
 const {eligible:g,totals}=trials[0];
 assert.deepEqual([g.sites,g.days,totals.sites,totals.days],[179,28947,223,34069]);
 assert.deepEqual(g.events.map(e=>e.gain),[[198,328,306,189],[216,283,238,132]]);
 for(const t of trials)for(const e of t.eligible.events){
  assert.deepEqual(e.loss,[0,0,0,0]);
  assert.deepEqual(e.trial,e.base.map((n,i)=>n+e.gain[i]));
 }
 const {AS,OC}=JSON.parse(file("calendar/review/combined-noon.json")).groups;
 assert.deepEqual([AS.days,AS.trained,OC.days,OC.trained],[88536,40,10192,0]);
 assert.deepEqual(AS.ramp.map(c=>c[3]),[88391,88536,88536,88536,88536,88481]);
 assert.deepEqual(OC.ramp,OC.clock);
 for(const t of [AS,OC]){
  assert.equal(t.days,t.sites*364-7*t.trained);
  assert.ok(t.rampLoss.flat().every(n=>n===0));
  assert.deepEqual(t.ramp.slice(1,5),t.clock.slice(1,5));
  assert.ok(t.base.some(c=>100*c[3]<99*t.days));
 }
});
import {calculateDiyanetSpringTrial as spring} from "../dist/index.js";
test("Spring trial requires the immediate prior week, consistent intervals and a northern transition",()=>{
 const date="2027-05-30",b=base(date);
 const week=(am,pm,common=0)=>Array.from({length:7},(_,i)=>{
  const d="2027-05-"+(23+i),v=base(d);
  const hh=(key,adjust)=>new Date((v[key].utcMinute+300+adjust+common)*60000).toISOString().slice(11,16);
  return {date:d,fajr:hh("fajr",-am),sunrise:hh("sunrise",0),maghrib:hh("maghrib",0),isha:hh("isha",pm)};
 });
 for(const observations of [week(0,0),week(4,4,60),week(3,0),week(2,1),week(-3,4),week(11,10)])
  assert.deepEqual(spring({...p,date,observations}),b);
 for(const n of [-5,5]){
  const opts={...p,date,observations:week(n,n)};
  const r=spring(opts);
  assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateDiyanetSpringTrial(opts))),r);
  assert.deepEqual(r.imsak,r.fajr);
  assert.ok(r.fajr.estimated&&r.isha.estimated);
  assert.equal(r.fajr.utcMinute,b.fajr.utcMinute-n);
  assert.equal(r.isha.utcMinute,b.isha.utcMinute+n);
  for(const key of ["sunrise","dhuhr","asr","maghrib"])assert.deepEqual(r[key],b[key]);
 }
 for(const change of [{latitude:60},{latitude:31},{date:"2027-05-31"},{date:"2027-05-29"},
  {date:"2027-05-31",observations:sample(4,4)},{observations:Array(7)},{observations:week(5,5).reverse()}])
  assert.throws(()=>spring({...p,date,observations:week(5,5),...change}),RangeError);
 assert.deepEqual(base(date),b);
});
test("Full-year replay includes all observed days, the original Asia score and every prior hit",()=>{
 const {groups,sites}=JSON.parse(file("calendar/review/spring-week.json"));
 const {summary}=JSON.parse(file("calendar/review/verified-clocks.json"));
 assert.equal(Object.keys(sites).length,10);
 for(const k of ["AS","OC","world"])assert.deepEqual(groups[k].base,summary[k].verified.map(r=>r.slice(1)));
 assert.equal(groups.world.days,273587);
 assert.equal(groups.AS.days,89060);
 assert.deepEqual(groups.AS.trial.map(c=>c[1]),[88282,88391,88368,88364,88368,88352]);
 assert.deepEqual(groups.world.gain.map(c=>c[1]),[1194,0,0,0,0,1141]);
 assert.deepEqual(groups.world.earlyGain.map(c=>c[1]),[346,0,0,0,0,347]);
 for(const g of [...Object.values(groups),...Object.values(sites)]){
  assert.ok(g.loss.flat().every(v=>v===0)&&g.earlyLoss.flat().every(v=>v===0));
  for(let i=0;i<6;i++)for(let n=0;n<4;n++){
   assert.equal(g.trial[i][n],g.base[i][n]+g.gain[i][n]);
   assert.equal(g.spring[i][n],g.base[i][n]+g.earlyGain[i][n]);
   assert.ok(g.trial[i][n]<=g.days);
  }
 }
 assert.ok(groups.AF.trial.every(c=>100*c[1]<99*groups.AF.days));
});
test("Spring calendar forecasts distinguish physical dawn from the estimated transition",()=>{
 const {sites}=JSON.parse(file("calendar/review/spring-week.json"));
 const {edges}=JSON.parse(file("calendar/review/last-dawn-jpl.json"));
 const index=date=>(Date.parse(date)-Date.UTC(2027,0,1))/86400000;
 let changed=0,physical=0;
 for(const s of Object.values(sites)){
  const {actual}=edges.find(e=>e.id===s.id);
  assert.equal(index(s.last)-index(s.first)+1,s.early);
  changed+=s.early;
  for(let i=index(s.first);i<=index(s.last);i++)physical+=+(i<actual[0]||i>actual[1]);
 }
 assert.deepEqual([changed,physical],[355,288]);
});

test("Independent onset uses only consistent recent twilight signals and preserves the other event",()=>{
 const date="2027-05-30",b=base(date);
 const input={...p,date,onset:"independent",observations:sample(3,0).map((row,i)=>{
  const d="2027-05-"+(23+i),v=base(d);
  return Object.fromEntries([["date",d],...["fajr","sunrise","maghrib","isha"].map(key=>[key,new Date((v[key].utcMinute+300-(key==="fajr"&&i>=5?3:0))*60000).toISOString().slice(11,16)])]);
 })};
 const r=spring(input);
 assert.equal(r.fajr.utcMinute,b.fajr.utcMinute-3);
 assert.deepEqual(r.fajr,r.imsak);
 for(const key of ["sunrise","dhuhr","asr","maghrib","isha"])assert.deepEqual(r[key],b[key]);
 assert.deepEqual(JSON.parse(JSON.stringify(browser.calculateDiyanetSpringTrial(input))),r);
 assert.throws(()=>spring({...input,onset:"other"}),RangeError);
 assert.deepEqual(spring({...input,onset:undefined}),b);
 input.observations[5].sunrise="07:00";
 assert.deepEqual(spring(input),b);
 const a=JSON.parse(file("calendar/review/spring-independent.json"));
 const paired=JSON.parse(file("calendar/review/spring-week.json"));
 for(const [k,g] of Object.entries(a.groups)){
  assert.deepEqual(g.base,paired.groups[k].base);
  assert.equal(g.days,paired.groups[k].days);
  assert.ok(g.loss.flat().every(n=>n===0));
  for(let i=0;i<6;i++)for(let n=0;n<4;n++)assert.equal(g.trial[i][n],g.base[i][n]+g.gain[i][n]);
 }
 assert.deepEqual(a.groups.world.gain.map(c=>c[1]),[1258,0,0,0,0,1159]);
 for(const r of a.changes)r.shift.forEach((v,i)=>assert.ok(Math.abs(r.before[i]-v)<=Math.abs(r.before[i])));
});
