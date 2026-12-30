// Extrapolations stay outside the library, including the independent 2023 Ramadan holdout.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculateMoscowTimetableTrial,calculatePrayerEvents} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const point={latitude:55.741469,longitude:37.615561};
const input={...point,method:"russia",timezone:"Europe/Moscow"};
function minute(s){
  assert.match(s,/^(?:[01]?\d|2[0-3]):[0-5]\d$/);
  return parseInt(s)*60+Number(s.slice(-2));
}
const clocks=x=>keys.map(k=>minute(x[k].time)+x[k].dayOffset*1440);
const ordinary=date=>clocks(calculatePrayerEvents({...input,date}));
function recent(date,version){
  const sun=new SolarTime(new Date(date),point);
  const mid=(sun.solar.declination+sun.nextSolar.declination)/2;
  const am=version===25?sun.solar.declination:mid, pm=version===25?mid:sun.nextSolar.declination;
  const rad=Math.PI/180,lat=point.latitude*rad;
  const arc=(dec,alt)=>{
    const d=dec*rad;
    const c=(Math.sin(alt*rad)-Math.sin(lat)*Math.sin(d))/(Math.cos(lat)*Math.cos(d));
    return Math.acos(Math.min(1,Math.max(-1,c)))*4/rad;
  };
  const n=sun.transit*60+180,r=arc(am,-50/60),s=arc(pm,-50/60);
  const day=md=>(Date.parse(date)-Date.parse(date.slice(0,5)+md))/86400000;
  const p=version===25?Math.min(day("05-02"),-day("07-30"))/30:Math.floor(Math.min(day("04-26"),-day("08-05"))/3)/12;
  const f=.25+.05*Math.max(0,Math.min(p,1));
  return [n-Math.min(arc(am,-18),r+.30*(1440-2*r)),n-r-5,n+5,ordinary(date)[3],n+s+5,n+Math.min(arc(pm,-15),s+f*(1440-2*s))].map(Math.round);
}
const digests={};
function read(name) {
  const b=readFileSync("test-data/private/"+name);
  digests[name.split("/").pop()]=createHash("sha256").update(b).digest("hex");
  return b;
}
read("swarm/russia48/2023.jpeg");
assert.equal(digests["2023.jpeg"],"b30820fb6c02b2c59b44f01004bf6e3ba7baf333d31492dc3e1782c4d7ae1412");
function load(path,first,n,monthly=false){
  const rows=read(path+".csv").toString().trim().split(/\r?\n/).filter(s=>!s.startsWith("date,")).map((s,i)=>{
    const [date,...cells]=s.split(",");
    const d=new Date(first);
    if(monthly)d.setUTCMonth(i);
    else d.setUTCDate(d.getUTCDate()+i);
    assert.equal(date,d.toISOString().slice(0,10));
    if(cells.length===7)assert.equal(cells.pop(),"0");
    assert.equal(cells.length,6);
    const target=cells.map(minute);
    assert.ok(target.every((t,k)=>!k||t>target[k-1]));
    return {date,target,base:ordinary(date),v25:recent(date,25),v26:recent(date,26)};
  });
  assert.equal(rows.length,n);
  return rows;
}
const official={
  2020:load("swarm/years47/ru20","2020-04-24",30),
  2021:load("0.5.0/russia/629V5","2021-04-13",30),
  2023:load("swarm/russia48/ru23","2023-03-23",30),
  2025:load("swarm/regions45/ruRegion","2025-01-01",365),
  2026:load("swarm/regions45/ru2026","2026-01-01",365),
};
const forecasts=load("swarm/russia48/forecast","2027-01-01",12,true);
for(const year of [2025,2026]){
  for(const row of official[year])assert.deepEqual(row["v"+(year%100)],clocks(calculateMoscowTimetableTrial({date:row.date})));
}
function score(rows) {
  const out={days:rows.length};
  for(const m of ["base","v25","v26"]){
    const err=rows.map(r=>r[m].map((t,i)=>Math.abs(t-r.target[i])));
    for(const k of [1,3]){
      out[m+"Within"+k]=keys.map((_,i)=>err.filter(e=>e[i]<=k).length);
      if(m!=="base")out[m+"Loss"+k]=keys.map((_,i)=>err.filter((e,j)=>e[i]>k&&Math.abs(rows[j].base[i]-rows[j].target[i])<=k).length);
    }
  }
  return out;
}
const scores=Object.fromEntries(Object.entries(official).map(([y,rows])=>[y,score(rows)]));
const transition=official[2023].slice(-5).map((r,i,a)=>({date:r.date,
  printedDayChange:i?r.target[0]-a[i-1].target[0]:null,
  v25Error:r.v25[0]-r.target[0],v26Error:r.v26[0]-r.target[0]}));
// Independent, unbounded geometric crossing. It receives no timetable clocks.
const angles=JSON.parse(execFileSync(process.env.PYTHON||"python3",["-c",`
import ephem,datetime as dt,json,sys
from zoneinfo import ZoneInfo
assert ephem.__version__=="4.2.1"
o=ephem.Observer()
o.lat,o.lon,o.pressure='55.741469','37.615561',0
out=[]
for d in json.load(sys.stdin):
    day=dt.datetime.fromisoformat(d).replace(tzinfo=ZoneInfo('Europe/Moscow'))
    start=day.astimezone(dt.timezone.utc).replace(tzinfo=None)
    def crossing(a):
        o.horizon=str(-a)
        rise=o.next_rising(ephem.Sun(),start=start,use_center=True).datetime()
        assert 0<(rise-start).total_seconds()<12*3600
        return round((rise-start).total_seconds()/60)
    out.append([crossing(16),crossing(18)])
print(json.dumps(out))
`],{input:JSON.stringify(official[2023].map(r=>r.date))}));
const physical=angles.map(([a,b],i)=>[a-official[2023][i].target[0],b-official[2023][i].target[0]]);
const geometry2023=[0,1].map(i=>({degrees:i?18:16,
  first26Within3:physical.slice(0,26).filter(e=>Math.abs(e[i])<=3).length,
  final4Errors:physical.slice(26).map(e=>e[i])}));
const result={keys,digests,scores,transition,geometry2023,secondary2027:score(forecasts)};
writeFileSync("site/calendar/review/russia48.json",JSON.stringify(result,null,2)+"\n");
console.log(scores[2023],transition,result.secondary2027);
