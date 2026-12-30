// Indexed readings only. Keep the two non-city columns for source diagnostics, never substitutions.
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {calculatePrayerEvents} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const dir="test-data/private/";
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
const {id,latitude,longitude,timezone}=catalog.find(p=>p.id==="QLB6B");
const point={id,latitude,longitude,timezone};
const digest={};
function source(name){
 const bytes=readFileSync(dir+name);
 digest[name.split("/").pop()]=createHash("sha256").update(bytes).digest("hex");
 return bytes.toString("utf8").trim();
}
const prior=JSON.parse(source("swarm/kw45/index.json")).dubai;
const archived=source("0.5.0/dubai/QLB6B.csv").split(/\r?\n/).slice(1).map(l=>l.slice(0,10));
const repeat=[],fresh=[],days=new Map();
function minute(s,k){
 assert.match(s,/^(?:[1-9]|1[0-2]):[0-5]?\d$/);
 const [h,m]=s.split(":").map(Number);
 return 60*(h+(k>=3?12:0))+m;
}
let last="";
for(const line of source("swarm/dubai55/columns.csv").split(/\r?\n/)){
 const [date,number,position,...cells]=line.split(",");
 assert.equal(cells.length,18);
 assert(date>last);
 last=date;
 const page=Number(number);
 assert.equal(page,4+(Date.parse(date)-Date.parse("2023-07-19"))/86400000);
 assert(Number(position)>0);
 const columns=[0,1,2].map(j=>keys.map((_,k)=>minute(cells[k*3+j],k)));
 days.set(date,columns);
 const seen=prior.find(r=>r[0]===date);
 assert(!archived.includes(date));
 if(seen){
   assert.deepEqual(seen,[date,page,...columns[0]]);
   repeat.push(date);
 }else fresh.push({date,page,columns});
}
assert.equal(digest["columns.csv"],"2b58f4ae3e3e9da24e80b2b4aa10e040546c7ead38149e2da676e1bbd47d3cd8");
assert.equal(fresh.length,56);
const solar=JSON.parse(execFileSync(process.env.PYTHON||"python3",["-c",`
import json,sys,ephem,math
from datetime import datetime
assert ephem.__version__=="4.2.1"
site,dates=json.load(sys.stdin)
o=ephem.Observer()
o.lat,o.lon,o.pressure=str(site["latitude"]),str(site["longitude"]),0
s=ephem.Sun()
rows=[]
for d in dates:
    start=ephem.Date(datetime.fromisoformat(d))
    o.date=noon=o.next_transit(s,start=start)
    s.compute(o)
    angle=math.atan(1/(1+1/math.tan(s.alt)))
    def event(deg,morning=False):
        o.horizon=deg
        solve=o.previous_rising if morning else o.next_setting
        return solve(s,start=noon,use_center=True)
    events=[event("-18:12",True),event("-0:50",True),noon,event(angle),event("-0:50"),event("-18:12")]
    rows.append([round(1440*(v-start)+off) for v,off in zip(events,[240,237,243,240,243,240])])
print(json.dumps(rows))
`],{input:JSON.stringify([point,fresh.map(r=>r.date)])}));
function blank(){return keys.map(()=>[0,0,0,0]);}
function add(t,k,d){for(let i=0;i<4;i++) t[k][i]+=+(Math.abs(d)<=i);}
const byMonth={},score=blank(),physical=blank(),ephemerisAgreement=blank(),misses=[];
for(const [j,{date,page,columns:[city,rural,hatta]}] of fresh.entries()){
 const m=date.slice(0,7);
 const group=byMonth[m]??={days:0,score:blank()};
 group.days++;
 const events=calculatePrayerEvents({...point,date,method:"dubai"});
 for(const [i,key] of keys.entries()){
   const [h,mm]=events[key].time.split(":").map(Number);
   const v=h*60+mm+1440*events[key].dayOffset;
   const delta=v-city[i],check=solar[j][i]-city[i];
   add(score,i,delta);
   add(physical,i,check);
   add(ephemerisAgreement,i,v-solar[j][i]);
   add(group.score,i,delta);
   if(Math.abs(delta)>1||Math.abs(check)>1)misses.push({date,page,key,delta,check,cityMinusRural:city[i]-rural[i],cityMinusHatta:city[i]-hatta[i]});
 }
}
for(const item of misses.filter(m=>Math.abs(m.delta)>3)){
 const k=keys.indexOf(item.key);
 const at=distance=>days.get(new Date(Date.parse(item.date)+distance*86400000).toISOString().slice(0,10));
 item.minusAdjacentMean=at(0).map((region,j)=>region[k]-(at(-1)[j][k]+at(1)[j][k])/2);
}
const result={keys,point,source:"https://api-crm.iacad.gov.ae/api/hijricalander1445.pdf",evidence:"indexed rows only",digest,days:fresh.length,repeat,score,physical,ephemerisAgreement,byMonth,misses};
writeFileSync("site/calendar/review/dubai55.json",JSON.stringify(result,null,2)+"\n");
console.log(score,ephemerisAgreement,JSON.stringify(misses));
