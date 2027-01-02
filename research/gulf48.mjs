// Local institutional calendars are contrasts, never references for the Gulf preset.
// Run after compiling, passing a Python interpreter with PyEphem as argv[2].
import {writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
import {catalog,keys,minute,inputs,rows} from "./gulf-calendars.mjs";
// Independent dawn model. No timetable clock is passed to the solar model.
const tasks=[...rows].flatMap(([id,days])=>{
 const {latitude,longitude}=catalog.find(p=>p.id===id);
 return [...days.keys()].sort().map(date=>[date,latitude,longitude]);
});
const solar=JSON.parse(execFileSync(process.argv[2]??"python3",["-B","-c",`
import ephem,json,sys,datetime
o=ephem.Observer()
o.pressure=0
o.horizon="-19:30"
sun=ephem.Sun()
result=[]
for date,lat,lon in json.load(sys.stdin):
 o.lat,o.lon=str(lat),str(lon)
 o.date=datetime.datetime.fromisoformat(date)+datetime.timedelta(hours=8)
 crossing=o.previous_rising(sun,use_center=True)
 result.append(round(crossing.datetime().replace(tzinfo=datetime.timezone.utc).timestamp()/60))
print(json.dumps([ephem.__version__,result]))
`],{input:JSON.stringify(tasks)}));
assert.equal(solar[1].length,tasks.length);
let next=0;
const sites=[];
const empty=()=>keys.map(()=>[0,0,0,0]);
for(const [id,days] of rows){
 const {countryCode,latitude,longitude,timezone}=catalog.find(p=>p.id===id);
 const s={id,countryCode,latitude,longitude,timezone,days:days.size,ranges:[],counts:empty(),gaps:{},incompatible:0,dawnPairIncompatible:0,solarWithinOne:0,dawnEarly:0};
 const hash=createHash("sha256");
 for(const [date,clocks] of [...days].sort()){
  const prev=s.ranges.at(-1);
  if(prev&&Date.parse(date)-Date.parse(prev[1])===86400000)prev[1]=date;
  else s.ranges.push([date,date]);
  const ev=calculatePrayerEvents({date,method:"gulf",latitude,longitude,timezone});
  const gap=clocks[5]-clocks[4];
  s.gaps[gap]=(s.gaps[gap]??0)+1;
  const dawnGap=ev.sunrise.utcMinute-ev.fajr.utcMinute;
  s.dawnPairIncompatible+=+(Math.abs(dawnGap-(clocks[1]-clocks[0]))>6);
  s.incompatible+=+(Math.abs(gap-90)>6);
  assert.equal(ev.isha.utcMinute-ev.maghrib.utcMinute,90);
  s.solarWithinOne+=+(Math.abs(ev.fajr.utcMinute-solar[1][next++])<=1);
  s.dawnEarly+=+(minute(ev.fajr.time)<clocks[0]);
  for(const [j,key] of keys.entries()){
   assert.equal(ev[key].dayOffset,0);
   const d=Math.abs(minute(ev[key].time)-clocks[j]);
   for(let i=0;i<4;i++)s.counts[j][i]+=+(d<=i);
   hash.update(ev[key].utcMinute+"\n");
  }
 }
 s.digest=hash.digest("hex");
 sites.push(s);
 console.log(id,s.days,s.counts.map(c=>c[3]).join("/"),s.incompatible,s.solarWithinOne,s.dawnEarly,Object.keys(s.gaps).join(","));
}
assert.equal(next,tasks.length);
writeFileSync("site/calendar/review/gulf48.json",JSON.stringify({kind:"contrast",keys,ephem:solar[0],inputs,sites},null,2)+"\n");
