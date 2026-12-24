// Retrospective sensitivity check. Inputs stay private. Run after building.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {experimentalMinutes} from "../dist/turkey.js";
import {clockReview,reviewedShift} from "./clock-review.mjs";
import {inverse} from "./reference-distance.mjs";

const read=file=>JSON.parse(readFileSync(file,"utf8"));
const [catalog,study,points]=process.argv.slice(2).map(read);
const north=new Set(catalog.filter(p=>p.latitude>=45).map(p=>p.countryCode));
const selected=new Map();
assert.equal(new Set(points.map(p=>p.id)).size,13);
for(const p of points){
  const row=catalog.find(c=>c.id===p.id);
  assert.deepEqual(p.catalog,[row.latitude,row.longitude]);
  const closer=[false,true].every(ellipsoid=>{
    const error=point=>Math.abs(inverse(point,undefined,ellipsoid).km-p.service.km);
    return error(p.fit)<error(p.catalog);
  });
  if(closer)selected.set(p.id,p.fit);
}
assert.equal(selected.size,11);
const clock=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
const totals={};
function add(key,delta){
  const s=totals[key]??={count:0,exact:0,near:0,max:0};
  s.count++;
  s.exact+=+(delta===0);
  s.near+=+(delta<=1);
  s.max=Math.max(s.max,delta);
}
const seen=new Set(),misses={};
for(const {id,days} of study){
  assert(!seen.has(id));seen.add(id);
  const {countryCode:cc,latitude,longitude,timezone}=catalog.find(r=>r.id===id);
  const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:timezone,hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  const profile=north.has(cc)?undefined:"solar-17";
  assert.equal(days.length,365);
  function replay([lat,lon]){
    let prev=-Infinity;
    return days.map(([date,...obs],i)=>{
      assert.equal(date,new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
      assert.equal(obs.length,6);
      obs.forEach(s=>assert.match(s,/^(?:[01]\d|2[0-3]):[0-5]\d$/));
      const times=experimentalMinutes(Date.parse(date)/86400000,lat,lon,cc==="TR",profile);
      const deltas=times.map((m,k)=>{
        assert(m>prev);prev=m;
        return (clock(obs[k])-clock(fmt.format(m*60000))+2160)%1440-720;
      });
      return [date,deltas];
    });
  }
  const original=replay([latitude,longitude]);
  const fitted=selected.has(id)?replay(selected.get(id)):original;
  // Freeze clock decisions from the original sample before scoring either view.
  const align=clockReview(timezone,original)!==null;
  for(const [label,rows] of Object.entries({original,fitted})){
    for(const [date,deltas] of rows){
      const offset=align?reviewedShift(timezone,date):0;
      for(const delta of deltas){
        const error=Math.abs(delta-offset);
        add(label+".raw",Math.abs(delta));
        add(label+".local",error);
        add(label+(date<"2027-03-01"?".winter":".later"),error);
        if(selected.has(id))add(label+".selected",error);
        if(label==="fitted"&&error>1)misses[id]=(misses[id]??0)+1;
      }
    }
  }
}
assert.equal(seen.size,445);
assert.equal(totals["original.selected"].count,11*2190);
assert.deepEqual(totals["original.local"],{count:974550,exact:905729,near:970661,max:8});
console.log(JSON.stringify({selected:[...selected.keys()],totals,misses},null,2));
