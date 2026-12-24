// Offline exploratory replay. No production defaults or zone overrides.
import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {experimentalMinutes} from "../dist/turkey.js";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {clockReview} from "./clock-review.mjs";

const read=file=>JSON.parse(readFileSync(file,"utf8"));
const catalog=read(process.argv[3]);
const northern=new Set(catalog.filter(r=>r.latitude>=45).map(r=>r.countryCode));
const clock=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
// Sydney is a reference clock for the Australian DST season only.
const reference=new Intl.DateTimeFormat("en-GB",{timeZone:"Australia/Sydney",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const seen=new Set();
for(const {id,days} of read(process.argv[2])){
  const row=catalog.find(c=>c.id===id);
  assert(row && !seen.has(id));
  seen.add(id);
  assert.equal(days.length,365);
  const {latitude,longitude,countryCode:code,timezone}=row;
  const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:timezone,hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  const scores={};
  const turkey=code==="TR";
  const apiClocks=[];
  const controls=[];
  const winterOffset=(clock(fmt.format(Date.UTC(2027,6,1)))+1440)%1440;
  for(const kind of ["api","fixed","sixteen","trial"]){
    let prev=-Infinity;
    const signed=[];
    const summary={exact:0,near:0,max:0,miss:[0,0,0,0,0,0],blocks:[]};
    for(const [i,[date,...obs]] of days.entries()){
      assert.equal(date,new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
      assert.equal(obs.length,6);
      obs.forEach(s=>assert.match(s,/^(?:[01]\d|2[0-3]):[0-5]\d$/));
      let times;
      try{
        if(kind==="api"){
          const events=calculateDiyanetEstimate({...row,date});
          times=keys.map(k=>events[k].time);
          apiClocks.push(times);
        }else{
          const profile=kind==="sixteen"?"solar-16":kind==="trial" && northern.has(code)?undefined:"solar-17";
          const minutes=experimentalMinutes(Date.parse(date)/86400000,latitude,longitude,turkey,profile);
          assert(minutes[0]>prev);
          prev=minutes.at(-1);
          times=minutes.map(m=>fmt.format(m*60000));
        }
      }catch(e){
        if(!["turkey_experimental_unsupported_profile","local_prayer_unresolved"].includes(e.message))throw e;
        scores[kind]=e.message;
        break;
      }
      if(kind==="trial"){
        if(typeof scores.api!=="string")assert.deepEqual(times,apiClocks[i],id+" "+date);
        // Diagnostics only. A matching clock does not identify a legal timezone.
        if(code==="AU"){
          const midnight=Date.parse(date);
          const difference=clock(reference.format(midnight))-600-(clock(fmt.format(midnight))-winterOffset);
          controls.push(difference);
        }
      }
      const deltas=times.map((s,k)=>(clock(obs[k])-clock(s)+2160)%1440-720);
      signed.push([date,deltas]);
      const shift=Math.round(deltas[2]/60)*60+0;
      const common=deltas.every(d=>Math.abs(d-shift)<=1)?shift:null;
      if(kind==="trial" && code==="AU")assert.equal(common,controls[i],date);
      const last=summary.blocks.at(-1);
      if(last && last[2]===common)last[1]=date;
      else summary.blocks.push([date,date,common]);
      deltas.forEach((v,k)=>{
        const d=Math.abs(v);
        summary.exact+=+(d===0);
        summary.near+=+(d<=1);
        summary.max=Math.max(summary.max,d);
        summary.miss[k]+=+(d>1);
      });
    }
    const review=clockReview(timezone,signed);
    if(review)summary.review=review;
    scores[kind]??=summary;
  }
  if(typeof scores.api!=="string")assert.deepEqual(scores.api,scores.trial,id);
  console.log(JSON.stringify({id,code,timezone,...scores}));
}
