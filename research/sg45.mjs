// Compare year-independent Asr rounding to two shadow solvers and three atmospheres.
import {readFileSync as read,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateSingaporeTimetableTrial} from "../dist/index.js";
const root="test-data/private/";
const here=root+"swarm/muis34/";
const loadSky=(name,digest)=>{
 const data=read(here+name+".csv","utf8");
 assert.equal(createHash("sha256").update(data).digest("hex"),digest);
 return new Map(data.trim().split("\n").map(line=>{
 const [date,...values]=line.split(",");
 return [date,values.map(Number)];
 }));
};
const sky=loadSky("shadow","7372b0896217b466b440131fb2019b03951dc8d03771c3fc426cb430d50acbc7");
const ephem=loadSky("ephem","f444f8aaccb914b1a65850948898192db09464f884b6fe3087f122a5ec41bdc4");
assert.equal(sky.size,1826);assert.equal(ephem.size,1826);

const minute=t=>parseInt(t)*60+Number(t.slice(-2));

const iso=(y,i)=>new Date(Date.UTC(y,0,i+1)).toISOString().slice(0,10);
const digests=[
 "41b40e41a078fb2643b59a23e422c3451e1686d2d06cea59a44c323092848cbd",
 "f36706c0139b30e321dae47c8d17bb496fc60b491f5e80a0664465a4a50b168a",
 "f5303aab49c2ca63a87a111ea0c7f56dcec80d9ca68f1a79213d96d1b52bb6ce",
 "29bc957d27c4b69d1228cccfdd9dd31bfaae2b430737362b0ab49cc442ef268c",
 "5bc702b253ca2433c104978fed34b19bf4a5ab66f48c2ad9ebb11eec522d0f78"
];
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import A from "../dist/vendor/adhan/Astronomical.js";
const rad=Math.PI/180;
// NOAA's 5°–85° branch. At higher noon altitudes the correction is zero.
function apparent(alt){
 const top=alt-8.8/3600*Math.cos(alt*rad);
 assert.ok(top>5);
 const c=1/Math.tan(top*rad);
 return top+(top>85?0:(58.1*c-0.07*c**3+0.000086*c**5)/3600);
}
function observed(s){
 const dec=A.interpolate(s.solar.declination,s.prevSolar.declination,s.nextSolar.declination,s.transit/24);
 const noon=apparent(90-Math.abs(s.observer.latitude-dec));
 const target=Math.atan(1/(1+1/Math.tan(noon*rad)))/rad;
 let h=target;
 for(let i=0;i<4;i++)h+=target-apparent(h);
 assert.ok(Math.abs(apparent(h)-target)<1e-10);
 return s.hourAngle(h,true)*60+480;
}
const result=[],infeasible=[];
for(let year=2023;year<=2027;year++){
 const src=read(year===2023?root+"swarm/muis5/muis2023.csv":here+"sgverify"+year+".csv","utf8");
 assert.equal(createHash("sha256").update(src).digest("hex"),digests[year-2023]);
 const r={year,days:0};
 for(const [i,line] of src.trim().split("\n").entries()){
  const [date,...cells]=line.split(",");
  r.days++;
  assert.equal(iso(year,i),date);
  const target=minute(cells[3]);
  const p={latitude:1.28967,longitude:103.85007};
  const trial=minute(calculateSingaporeTimetableTrial({date}).asr.time);
  const raw=minute(calculatePrayerEvents({date,...p,method:"singapore",timezone:"Asia/Singapore"}).asr.time);
  const solar=new SolarTime(new Date(date),p);
  const a=solar.afternoon(1)*60+480;
  assert.equal(raw,Math.round(a));
  const roots=[...sky.get(date),...ephem.get(date)];
  const refracted=[roots[1],roots[2],roots[4],roots[5]];
  const noaa=observed(solar);
  const min=Math.ceil(Math.max(...refracted)-1),max=Math.floor(Math.min(...refracted)+1);
  assert.ok(min<=max&&min<=target+1);
  if(max<target-1){
   const required=refracted.map(x=>(target-1-x)*60);
   infeasible.push({date,minSeconds:+Math.min(...required).toFixed(3),maxSeconds:+Math.max(...required).toFixed(3)});
  }
  const ordinary=minute(calculatePrayerEvents({date,...p,method:"singapore",timezone:"Asia/Singapore",singaporeProfile:"upward"}).asr.time);
  assert.equal(ordinary,Math.floor(a+59/60));
  const tests=Object.fromEntries([55,56,57,58,59,60].map(sec=>["s"+sec,Math.floor(noaa+sec/60)]));
  for(const [k,v] of Object.entries({raw,trial,ordinary,...tests,allowed:max})){
   const d=r[k]??={exact:0,within:0,far:0,lost:0,prior:0,lostOne:0,vacuum:0,earlier:0,peak:0,misses:[]};
   d.lostOne+=+(Math.abs(v-target)>1&&Math.abs(raw-target)<=1);
   d.vacuum+=+(Math.abs(v-roots[0])>1||Math.abs(v-roots[3])>1);
   d.exact+=+(v===target);
   d.within+=+(Math.abs(v-target)<=1);
   d.lost+=+(v!==target&&raw===target);
   d.prior+=+(v!==target&&trial===target);
   d.earlier+=+(v<raw);
   const worst=60*Math.max(...refracted.map(x=>Math.abs(v-x)));
   d.far+=+(worst>60);
   d.peak=Math.max(d.peak,+worst.toFixed(3));
   if(Math.abs(v-target)>1)d.misses.push(date);
  }
 }
 result.push(r);
 assert.equal(r.days,year===2024?366:365);
}
assert.deepEqual(infeasible.map(d=>d.date),result.flatMap(r=>r.allowed.misses));
writeFileSync(new URL("../site/calendar/review/sg45.json",import.meta.url),JSON.stringify({rows:result,infeasible},null,2)+"\n");
