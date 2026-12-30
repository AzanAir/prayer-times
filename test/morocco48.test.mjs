import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents} from "../dist/index.js";
const load=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url)));
const report=load("site/calendar/review/morocco48.json");
const sites=load("site/calendar/review/atlas46.json").moroccoSrtm.sites;
const points=load("research/calculator-cities.json");
test("Habous January 2027 partial month remains separate from the spring mirror",()=>{
  assert.equal(Object.keys(report.cities).length,15);
  assert.deepEqual(report.official[1],{days:135,base:[0,30,59,103],trial:[29,85,123,135],lost:[0,0,0,0]});
  for(const [j,row] of report.official.entries()){
    if(j!==1)assert.deepEqual(row.base,row.trial);
    assert.equal(row.trial[3],135);
  }
  for(const key of ["base","trial","lost"]){
    for(let i=0;i<4;i++)assert.equal(Object.values(report.cities).reduce((a,c)=>a+c[key][i],0),report.official[1][key][i]);
  }
  assert.equal(report.mirrorOverlap,30);
  assert.deepEqual(report.secondary,{days:29,base:[0,0,0,10],trial:[21,29,29,29],lost:[0,0,0,0]});
  const hash=createHash("sha256");
  function check(id,date,local=false){
    const o={...points.find(p=>p.id===id),date,method:"morocco"};
    const east=Math.acos(6371000/(6371000+sites[id].height))*180/Math.PI;
    const standard=calculatePrayerEvents(o);
    const alternative=calculatePrayerEvents({...o,moroccoHorizon:{east,west:0}});
    const clock=e=>local?parseInt(e.time)*60+Number(e.time.slice(3)):e.utcMinute-Date.parse(date)/60000;
    const base=report.keys.map(k=>clock(standard[k]));
    const trial=Math.min(base[1],clock(alternative.sunrise));
    hash.update([id,date,...base,trial].join(",")+"\n");
  }
  for(const id of Object.keys(sites).sort()){
    for(let day=1;day<=9;day++)check(id,"2027-01-0"+day);
  }
  for(let i=0;i<29;i++)check("JPJKX",new Date(Date.UTC(2026,2,20+i)).toISOString().slice(0,10),true);
  assert.equal(hash.digest("hex"),report.predictions);
});
