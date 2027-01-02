import assert from "node:assert/strict";
import test from "node:test";
import {createHash} from "node:crypto";
import {calculatePrayerEvents} from "../dist/index.js";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import Coordinates from "../dist/vendor/adhan/Coordinates.js";
import report from "../site/calendar/review/dip66.json" with {type:"json"};
test("Morocco isolates the horizon angle and the sunrise margin at 40 fixed locations",()=>{
 assert.equal(report.points.length,40);
 for(const p of report.points){
  const hash=createHash("sha256");
  const {latitude,longitude,elevation}=p;
  for(let i=0;i<101;i++){
   const d=new Date(Date.UTC(2026,9,1+i));
   const date=d.toISOString().slice(0,10);
   const o={date,latitude,longitude,method:"morocco",timezone:"Africa/Casablanca"};
   const raw=calculatePrayerEvents(o).sunrise.utcMinute;
   const solar=new SolarTime(d,new Coordinates(latitude,longitude));
   const v=d.valueOf()/60000+Math.round(solar.hourAngle(-.833-.0293*Math.sqrt(elevation),false)*60);
   const east=Math.acos(6371000/(6371000+elevation))*180/Math.PI;
   const geo=calculatePrayerEvents({...o,moroccoHorizon:{east,west:0}}).sunrise.utcMinute;
   hash.update([raw,Math.min(raw,geo),Math.min(raw,v-1),Math.min(raw,geo-1),v-2].join("/")+"\n");
  }
  assert.equal(hash.digest("hex"),p.hash);
 }
});
test("A better one-minute count can still displace previously exact Moroccan sunrises",()=>{
 const all=Object.values(report.blocks);
 assert.deepEqual(all.map(r=>r.days),[1380,135,2300,225]);
 const sum=(field,k)=>report.models.map((_,i)=>all.reduce((a,b)=>a+b.scores[i][field][k],0));
 assert.deepEqual(sum("hits",1),[1050,3004,2873,3924,3797]);
 assert.deepEqual(sum("hits",3),[2797,4040,4040,4040,4040]);
 assert.deepEqual(sum("lost",0),[1067,0,588,1089,490]);
 for(const b of all)for(const s of b.scores)
  assert.deepEqual(s.hits.map((n,i)=>n+s.lost[i]-s.gained[i]),b.scores[1].hits);
});
