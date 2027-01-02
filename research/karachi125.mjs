import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const dir="test-data/private/swarm/karachi125/",hash=x=>createHash("sha256").update(x).digest("hex");
const raw=read(dir+"table.json"),table=JSON.parse(raw),solar=JSON.parse(read(dir+"transit.json"));
assert.equal(hash(raw),"5f63f2378e00ef4a2ec2660e5b1bf5539a8a94cf93ae180af5129cc6985b8d79");
const url="https://departments.dawateislami.net/toqeet/ppt/karachi.pdf";
const sha256=hash(read(dir+"karachi.pdf"));
assert.equal(sha256,"e7cf9401d4671b118b49092bd15be0ed6a23f1773fa6ce4254e97598db900a8e");
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const point={latitude:24+53/60+41/3600,longitude:67+3/60+41/3600,timezone:"Asia/Karachi"};
const city=JSON.parse(read("../location-catalog/locations.json")).find(r=>r.id==="VSUY9");
const stats=()=>({hits:[0,0,0,0],min:Infinity,max:-Infinity});
function hit(s,v){
 s.min=Math.min(s.min,v);s.max=Math.max(s.max,v);
 for(let i=0;i<4;i++)s.hits[i]+=+(Math.abs(v)<=60*i);
}
const years=[],months={},summary=()=>({days:0,station:keys.map(stats),city:keys.map(stats),plusOne:stats(),transit:stats(),solarError:stats(),civil:stats(),shifted:0});
const all=summary();
for(let year=2008;year<=2033;year++){
 const row={year,...summary()},forecast=[];
 for(let ms=Date.UTC(year,0,1);ms<Date.UTC(year+1,0,1);ms+=86400000){
  const date=new Date(ms).toISOString().slice(0,10),ref=table[date.slice(5)];
  const opts={method:"karachi",madhab:"hanafi",date};
  const a=calc({...point,...opts}),b=calc({...city,...opts});
  const seconds=e=>(e.utcMinute-ms/60000+300)*60;
  const x=keys.map(k=>seconds(a[k])),y=keys.map(k=>seconds(b[k]));
  const offset=parseInt(a.dhuhr.time)*3600+Number(a.dhuhr.time.slice(-2))*60-x[2];
  assert.ok(offset===0||offset===3600&&year<=2009);
  assert.ok(Number.isFinite(solar[date]));
  forecast.push([date,...x,...y,offset]);
  for(const s of [all,row,...(year===2028?[months[date.slice(5,7)]??=summary()]:[])]){
   s.days++;
   s.shifted+=+(offset!==0);
   for(const [j,col] of [0,1,3,4,5,6].entries()){
    hit(s.station[j],x[j]-ref[col]);hit(s.city[j],y[j]-ref[col]);
   }
   hit(s.civil,x[2]+offset-ref[3]);
   hit(s.plusOne,x[2]+60-ref[3]);
   hit(s.transit,Math.round((solar[date]-ref[3])*1000)/1000);
   hit(s.solarError,Math.round((x[2]-solar[date])*1000)/1000);
  }
 }
 years.push({...row,digest:hash(JSON.stringify(forecast))});
}
console.log(all,years[20]);
write("site/calendar/review/karachi125.json",JSON.stringify({url,sha256,table:hash(raw),point,keys,all,years,months})+"\n");
