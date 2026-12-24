// Replay normalized, full-year local wall clocks. No network or provider IDs.
import {readFileSync,writeFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate} from "../dist/index.js";
import {experimentalMinutes} from "../dist/turkey.js";

const read=file=>JSON.parse(readFileSync(file,"utf8"));
const snapshot=(file,name)=>runInNewContext(readFileSync(new URL("../site/"+file,import.meta.url),"utf8")+"\n"+name);
const {byCode,coverage}=snapshot("coverage.js","continentData");
const study=snapshot("annual.js","annualRaw");
const catalog=new Map(read(process.argv[3]).map(row=>[row.id,row]));
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const clock=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
const seen=new Set();
const totals={api:{},solar:{}};
for(const {id,days} of read(process.argv[2])){
  const row=catalog.get(id);
  assert(row && !seen.has(id),id);
  seen.add(id);
  assert(!study.cities[row.city.split(" · ")[0]+" · "+row.countryCode],id);
  const group=byCode[row.countryCode];
  assert(coverage[group]);
  assert.equal(days.length,365);
  const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:row.timezone,hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
  let profile,exact=0,near=0,max=0;
  for(const [i,[date,...observed]] of days.entries()){
    assert.equal(date,new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
    assert.equal(observed.length,6);
    let times,kind="api";
    try{
      const events=calculateDiyanetEstimate({...row,date});
      times=keys.map(k=>events[k].time);
    }catch(error){
      if(error.message!=="turkey_experimental_unsupported_profile")throw error;
      kind="solar";
      times=experimentalMinutes(Date.parse(date)/86400000,row.latitude,row.longitude,false,"solar-17")
        .map(m=>fmt.format(m*60000));
    }
    profile??=kind;
    assert.equal(profile,kind);
    assert.equal(times.length,6);
    for(const [j,value] of times.entries()){
      for(const s of [value,observed[j]])assert.match(s,/^(?:[01]\d|2[0-3]):[0-5]\d$/);
      const delta=Math.abs((clock(value)-clock(observed[j])+2160)%1440-720);
      if(delta===0)exact++;
      if(delta<=1)near++;
      max=Math.max(max,delta);
    }
  }
  const bucket=totals[profile][group]??=[0,0,0,0];
  bucket[0]++; bucket[1]+=exact; bucket[2]+=near; bucket[3]=Math.max(bucket[3],max);
}
for(const [kind,rows] of Object.entries(totals))
  totals[kind]=Object.fromEntries(Object.keys(coverage).filter(c=>rows[c]).map(c=>[c,rows[c]]));
writeFileSync(process.argv[4],"// Additional full-year 2027 archive. Cities, exact, within one minute, maximum.\nconst supplement = "+JSON.stringify(totals)+";\n");
