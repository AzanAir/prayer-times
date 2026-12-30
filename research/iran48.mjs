// Secondary and geometric checks only. The university's two absent columns remain absent.
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {calculatePrayerEvents} from "../dist/index.js";

const input="test-data/private/swarm/iran48/";
const catalog=JSON.parse(readFileSync("../location-catalog/locations.json"));
const events=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const pins={
 "2MY67":"909938cd82acd0cb94134fa7d28f584d362dc69fa93f201c2bd5d7faabc7e459",
 "9TEVV":"934ac7441dca487de3f106502dc931c083e19aa59c2ddbfdbbb2df6e4a4c9155",
 "J63MY":"bfce62f9cb536acadb3a0b7fae1ce7198f6139a35d40b14d5e7ae1b3ec5b9579"
};
const pts=Object.keys(pins).map(id=>catalog.find(p=>p.id===id));
// No provider clocks or AzanAir outputs are passed to PyEphem.
const solar=JSON.parse(execFileSync(process.env.PYTHON||"python3",["-c",`
import datetime as dt,ephem,math,json,sys
assert ephem.__version__=="4.2.1"
out={}
for p in json.load(sys.stdin):
    obs=ephem.Observer()
    obs.lat=str(p["latitude"])
    obs.lon=str(p["longitude"])
    obs.pressure=0
    sun=ephem.Sun()
    rows=out[p["id"]]=[]
    for i in range(366):
        begin=ephem.Date(dt.datetime(2028,1,1)+dt.timedelta(days=i))
        obs.date=obs.next_transit(sun,start=begin)
        sun.compute(obs)
        shadow=1/math.tan(sun.alt)
        def minutes(angle):
            obs.horizon=angle
            instant=obs.next_setting(sun,start=obs.date,use_center=True)
            return round(instant.datetime().replace(tzinfo=dt.timezone.utc).timestamp()/60)
        rows.append([minutes(math.atan(1/(1+shadow))),minutes("-14")])
print(json.dumps(out))
`],{input:JSON.stringify(pts)}));
const count=()=>[0,0,0,0];
const group=()=>({days:0,software:events.map(count),geometry:[count(),count()],softwareGeometry:[count(),count()]});
const score=(r,error)=>{for(let t=0;t<=3;t++)r[t]+=+(Math.abs(error)<=t);};
const out={year:2028,events,physicalEvents:["asr","isha"],source:"software",rows:[],total:group()};
for(const {id,latitude,longitude,timezone,countryCode} of pts){
 const bytes=readFileSync(input+id+".json");
 const hash=createHash("sha256").update(bytes).digest("hex");
 assert.equal(hash,pins[id]);
 assert.equal(timezone,"Asia/Tehran");
 assert.equal(countryCode,"IR");
 const url="https://api.aladhan.com/v1/calendar/2028?latitude="+latitude+"&longitude="+longitude+"&method=7&school=0&timezonestring=Asia%2FTehran";
 const data=Object.values(JSON.parse(bytes).data).flat();
 assert.equal(data.length,366);
 const row={id,latitude,longitude,url,hash,...group()};
 const digest=createHash("sha256");
 for(const [i,{meta,date,timings}] of data.entries()){
  const day=new Date(Date.UTC(2028,0,i+1)).toISOString().slice(0,10);
  assert.equal(day,date.gregorian.date.split("-").reverse().join("-"));
  assert.deepEqual([meta.latitude,meta.longitude,meta.timezone,meta.school,meta.method.id],[latitude,longitude,timezone,"STANDARD",7]);
  assert.deepEqual(meta.method.params,{Fajr:17.7,Isha:14,Maghrib:4.5,Midnight:"JAFARI"});
  assert.ok(Object.values(meta.offset).every(n=>n===0));
  const result=calculatePrayerEvents({latitude,longitude,timezone,countryCode,date:day,method:"tehran"});
  const utc=events.map(k=>result[k].utcMinute);
  digest.update([day,...utc].join(",")+"\n");
  for(const g of [row,out.total])g.days++;
  for(const [j,key] of events.entries()){
   assert.equal(result[key].dayOffset,0);
   const v=timings[key[0].toUpperCase()+key.slice(1)].slice(0,5);
   assert.match(v,/^([01]\d|2[0-3]):[0-5]\d$/);
   const minutes=v=>parseInt(v)*60+Number(v.slice(3,5));
   const delta=minutes(result[key].time)-minutes(v);
   const k=out.physicalEvents.indexOf(key);
   for(const g of [row,out.total]){
    score(g.software[j],delta);
    if(k<0)continue;
    const err=utc[j]-solar[id][i][k];
    score(g.geometry[k],err);
    score(g.softwareGeometry[k],err-delta);
   }
  }
 }
 row.engine=digest.digest("hex");
 out.rows.push(row);
}
writeFileSync("site/calendar/review/iran48.json",JSON.stringify(out,null,2)+"\n");
console.log(out.total);
