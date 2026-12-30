// Run from the repository root with the private archive and PyEphem 4.2.1.
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {calculatePrayerEvents,calculateAmmanTimetableTrial} from "../dist/index.js";

const events=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const digests={};
function csv(file) {
  const bytes=readFileSync("test-data/private/"+file+".csv");
  digests[file.split("/").pop()]=createHash("sha256").update(bytes).digest("hex");
  return bytes.toString().trim().split(/\r?\n/).filter(s=>!s.startsWith("date,")).map(s=>s.split(","));
}
function minute(s){
  assert.match(s,/^(?:[01]\d|2[0-3]):[0-5]\d$/);
  return Number(s.slice(0,2))*60+Number(s.slice(3));
}
const rows=new Map(), repeats={};
function add(file,extra=false){
  const fresh=[];
  let overlap=0;
  for(const [date,...values] of csv(file)){
    assert.equal(new Date(date).toISOString().slice(0,10),date);
    if(extra) assert.match(values.pop(),/^\d+$/);
    assert.equal(values.length,6);
    const clocks=values.map(minute);
    assert(clocks.every((v,i)=>!i||v>clocks[i-1]));
    if(rows.has(date)){
      assert.deepEqual(rows.get(date),clocks,date);
      overlap++;
    }else{
      rows.set(date,clocks);
      fresh.push(date);
    }
  }
  repeats[file.split("/").pop()]=overlap;
  return fresh;
}
add("0.5.0/additional/jordan/amman-zarqa");
add("swarm/sources45/may");
add("swarm/years47/jo25");
const old=[...rows.keys()];
const spring=add("swarm/jordan48/spring",true);
const summer=add("swarm/jordan48/june-july",true);
const ambiguous=["2026-06-20","2026-06-26"];
assert(ambiguous.every(d=>summer.includes(d)));
const added=[...spring,...summer.filter(d=>!ambiguous.includes(d))];
const dates=[...old,...added].sort();
function score(group) {
  const stats={days:group.length};
  const err=(date,trial)=>{
    const clocks=trial ? calculateAmmanTimetableTrial({date}) :
      calculatePrayerEvents({date,latitude:31.95522,longitude:35.94503,timezone:"Asia/Amman",method:"jordan"});
    return events.map((k,i)=>minute(clocks[k].time)+1440*clocks[k].dayOffset-rows.get(date)[i]);
  };
  const base=group.map(d=>err(d,false)), trial=group.map(d=>err(d,true));
  for(const tol of [0,1,3]){
    for(const [key,errors] of Object.entries({base,trial})){
      stats[key+tol]=events.map((_,i)=>errors.filter(row=>Math.abs(row[i])<=tol).length);
    }
    stats["lost"+tol]=events.map((_,i)=>base.filter((r,j)=>Math.abs(r[i])<=tol&&Math.abs(trial[j][i])>tol).length);
  }
  return stats;
}
const groups={previous:score(old),newSpring:score(spring),newSummer:score(summer.filter(d=>!ambiguous.includes(d))),
  newCombined:score(added),combined:score(dates),uncertain:score(ambiguous)};
const deviations=csv("swarm/jordan48/march-sunrises").map(([city,...cells])=>{
  const [before,same,after]=cells.map(minute);
  if(city==="Amman")assert.deepEqual(cells.map(minute),[2,3,4].map(d=>rows.get("2025-03-0"+d)[1]));
  return same-(before+after)/2;
});
// Evaluate the geometric altitude at the indexed time with atmospheric refraction disabled.
const sun=JSON.parse(execFileSync(process.env.PYTHON||"python3",["-c",`
import datetime as dt, json, math, sys, ephem
from zoneinfo import ZoneInfo
assert ephem.__version__=="4.2.1"
out=[]
for d,cells in json.load(sys.stdin):
    day=dt.datetime.fromisoformat(d).replace(tzinfo=ZoneInfo("Asia/Amman"))
    def angle(t,lat,lon):
        observer=ephem.Observer()
        observer.lat,observer.lon,observer.pressure=str(lat),str(lon),0
        observer.date=(day+dt.timedelta(minutes=t)).astimezone(dt.timezone.utc).replace(tzinfo=None)
        return round(math.degrees(ephem.Sun(observer).alt),2)
    east=(31.98333,35.98333)
    west=(32.025,35.8381)
    observer=ephem.Observer()
    observer.lat,observer.lon,observer.pressure=str(west[0]),str(west[1]),0
    observer.date=dt.datetime.fromisoformat(d)
    noon=observer.next_transit(ephem.Sun())
    solar=ephem.Sun(noon)
    asr=math.degrees(math.atan(1/(1+math.tan(abs(observer.lat-solar.dec)))))
    transit=noon.datetime().replace(tzinfo=dt.timezone.utc).astimezone(day.tzinfo)
    out.append(dict(altitudes=[angle(t,*(east if i<2 else west)) for i,t in enumerate(cells)],
                    asrTarget=round(asr,2),noonError=round(cells[2]-(transit-day).total_seconds()/60,2)))
print(json.dumps(out))
`],{input:JSON.stringify(dates.map(d=>[d,rows.get(d)]))}));
const anomalies=[],normal=events.map(()=>[]);
dates.forEach((date,i)=>{
  const t=calculateAmmanTimetableTrial({date});
  for(const [j,key] of events.entries()){
    const error=minute(t[key].time)-rows.get(date)[j];
    const altitude=sun[i].altitudes[j];
    if(Math.abs(error)>3) {
      const anomaly={date,key,error,altitude};
      if(key==="asr") anomaly.oneShadowTarget=sun[i].asrTarget;
      if(key==="dhuhr") anomaly.sourceMinusTransit=sun[i].noonError;
      anomalies.push(anomaly);
    } else normal[j].push(altitude);
  }
});
const result={scope:"Amman / Zarqa, indexed ministry tables only",events,digests,repeats,groups,ambiguous,
  march3SunriseMinusAdjacentMean:deviations,
  trialWithinThreeAltitudeRanges:normal.map(v=>[Math.min(...v),Math.max(...v)]),anomalies};
writeFileSync("site/calendar/review/jordan48.json",JSON.stringify(result,null,2)+"\n");
