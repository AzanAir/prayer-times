// Retrospective test. Use only the two horizon columns of this sheet's date.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents} from "../dist/index.js";
const input=readFileSync("test-data/private/swarm/king4/samples.json");
assert.equal(createHash("sha256").update(input).digest("hex"),"a8b5b63ef856bc180a151ec95cf1404da0415afcdaa32bbfbf4261f1b21c8037");
const {sites,rows}=JSON.parse(input);
const counts=()=>({hits:[0,0,0,0],loss:[0,0,0,0],far:0});
const result={},seen=new Set();
function model(start,point,rise,set){
 const a=new SolarTime(new Date(start),point);
 const b=new SolarTime(new Date(start-86400000),point);
 const error=s=>Math.abs(s.sunrise*60-rise)+Math.abs(s.sunset*60-set);
 const shifted=error(b)<error(a);
 const s=shifted?b:a;
 const printed=Math.ceil(60*(2*s.transit-s.hourAngle(-15,true)));
 const crossing=60*a.hourAngle(-15,false);
 const bounded=Math.min(Math.floor(crossing+1),Math.max(Math.ceil(crossing-1),printed));
 return {shifted,crossing,printed,bounded};
}
const austin=readFileSync("test-data/private/swarm/isna15/austin.json");
assert.equal(createHash("sha256").update(austin).digest("hex"),"26f40841f23c08878443b26e9dfc689b6e26795fe57f53275f088d8b479e24c1");
const local=JSON.parse(austin).filter(s=>s.printed).flatMap(s=>s.rows.map(([date,cells])=>({site:"austin",date,cells})));
assert.equal(local.length,149);
for(const {site,date,t:utc,b,cells} of [...rows,...local]){
 if(site==="ocean"){assert.equal(utc[1],null);continue;}
 assert.ok(!seen.has(site+date));seen.add(site+date);

 const [latitude,longitude,timezone,madhab]=sites[site],point={latitude,longitude,timezone,madhab};
 const start=Date.parse(date);
 const event=calculatePrayerEvents({...point,date,method:"isna"}).fajr;
 const raw=event.utcMinute-start/60000;
 if(b)assert.equal(raw,b[0]);
 const offset=raw-parseInt(event.time)*60-Number(event.time.slice(-2));
 const t=utc??cells.map(v=>v+offset);
 assert.ok([0,1,4].every(i=>Number.isInteger(t[i])));
 const {shifted,crossing,printed,bounded}=model(start,point,t[1],t[4]);
 const key=cells?"austin24":site==="king"?date.slice(0,4):site;
 const r=result[key]??={days:0,shifted:0,raw:counts(),printed:counts(),bounded:counts()};
 r.days++;r.shifted+=+shifted;
 for(const [name,v] of Object.entries({raw,printed,bounded})){
  const delta=Math.abs(v-t[0]);
  for(let n=0;n<4;n++){
   r[name].hits[n]+=+(delta<=n);
   r[name].loss[n]+=+(delta>n&&Math.abs(raw-t[0])<=n);
  }
  r[name].far+=+(Math.abs(v-crossing)>1);
 }
}
assert.equal(seen.size,1362);
writeFileSync("site/calendar/review/kingston-horizon.json",JSON.stringify(result,null,2)+"\n");
