// Independent of the Python study. These are counts, not a calendar API.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import {calculatePrayerEvents as calc} from "../dist/index.js";
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const read=f=>JSON.parse(readFileSync(f));
const catalog=read(new URL("../../location-catalog/locations.json",import.meta.url)).find(p=>p.id==="26TG9");
assert.equal(catalog.countryCode,"TN");
const dip=Math.acos(6371000/(6371000+314))*180/Math.PI;
const minute=t=>parseInt(t)*60+Number(t.slice(-2));
const rows=[];
for(const [folder,dates] of [[process.argv[2],["03-20","06-21","09-23","12-21"]],[process.argv[3],["01-15","04-15","07-15","10-15"]]]){
 for(const [kind,point] of [["inm",{latitude:34.421,longitude:8.787}],["catalog",catalog]]){
  const events=keys.map(()=>[0,0,0]),baseline=keys.map(()=>[0,0,0]);
  const r={kind,dates,baseline,events,lost:0,exactLost:0};
  for(const d of dates){
   const date="2026-"+d;
   const [p,s]=["prayer","solar"].map(k=>read(join(folder,"638-"+date+"-"+k+".json")).data);
   for(const v of [p,s]){
    assert.deepEqual([v.active,v.date,v.delegation.id,v.gouvernorat.id,+v.lat,+v.lng],[true,date+" 00:00",638,365,34.421,8.787]);
   }
   const ref=[p.sobh,s.lever,p.dhohr,p.aser,p.magreb,p.isha].map(minute);
   const b=calc({...point,date,timezone:"Africa/Tunis",method:"tunisia"});
   const solar=new SolarTime(new Date(date),point);
   const trial=keys.map((k,i)=>{
    const a=minute(b[k].time);
    if(i===2||i===3)return a;
    return Math.round(60*solar.hourAngle(-dip-(i===0||i===5?18:50/60),i>3))+60+(i===4?2:0);
   });
   for(const [i,t] of trial.entries()){
    const a=minute(b[keys[i]].time);
    assert.ok(Number.isInteger(t)&&(!i||trial[i-1]<t));
    for(const [h,v] of [[baseline,a],[events,t]]){
     h[i][0]++;h[i][1]+=+(ref[i]===v);h[i][2]+=+(Math.abs(ref[i]-v)<=1);
    }
    r.lost+=+(Math.abs(ref[i]-a)<=1&&Math.abs(ref[i]-t)>1);
    r.exactLost+=+(ref[i]===a&&ref[i]!==t);
   }
  }
  rows.push(r);
  console.log(kind,dates[0],events.map(e=>e[1]).join("/"),events.map(e=>e[2]).join("/"),r.lost,r.exactLost);
 }
}
writeFileSync(new URL("../site/calendar/review/gafsa.json",import.meta.url),JSON.stringify({dip,rows})+"\n");
