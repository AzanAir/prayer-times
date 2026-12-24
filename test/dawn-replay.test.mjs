import test from "node:test";
import assert from "node:assert/strict";
import {experimentalMinutes} from "../dist/turkey.js";
import {solar} from "../research/summer-trial.mjs";
import {trial,variants} from "../research/dawn-replay.mjs";

test("last-dawn replay matches the engine over ordinary and leap years",()=>{
  for(const year of [2026,2027,2028]){
    const start=Date.UTC(year,0,1)/86400000;
    const days=Date.UTC(year+1,0,1)/86400000-start;
    for(const [lat,lon] of [[48.76,122],[50,36],[51.5,71],[59.9,10],[60.1,10],[63,-110]]){
      const raw=Array.from({length:days},(_,i)=>solar(start+i,lat,lon,16));
      const reference=raw.map((_,i)=>experimentalMinutes(start+i,lat,lon,false).map(v=>v-(start+i)*1440));
      for(const mode of variants){
        const result=trial(raw,lat,lon,start,mode);
        if(mode==="base")assert.deepEqual(result,reference);
        let last=-Infinity;
        for(const [i,times] of result.entries()){
          for(const [k,value] of times.entries()){
            if(k!==0&&k!==5)assert.equal(value,reference[i][k]);
            assert(value+i*1440>last);
            last=value+i*1440;
          }
        }
      }
    }
  }
});

test("opposite boundary probes can change the spring dawn without moving other solar events",()=>{
  const start=Date.UTC(2027,0,1)/86400000;
  for(const [lat,lon,step,mode] of [[48.75723,121.90911,0.005,"edgeNorth"],[48.94776,89.14358,-0.005,"edgeSouth"]]){
    const year=x=>Array.from({length:365},(_,i)=>solar(start+i,x,lon,16));
    const raw=year(lat);
    const first=rows=>rows.findIndex(r=>!Number.isFinite(r.times[0]));
    assert.equal(first(year(lat+step)),first(raw)-Math.sign(step));
    const base=trial(raw,lat,lon,start,"base");
    const probe=trial(raw,lat,lon,start,mode);
    assert(probe.some((r,i)=>Math.abs(r[0]-base[i][0])>1));
    assert.deepEqual(probe.map(r=>r.slice(1,5)),base.map(r=>r.slice(1,5)));
  }
});
