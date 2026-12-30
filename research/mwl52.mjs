// Fixed 1 km north/south/east/west probes. These are sensitivity tests,
// never select the closest clock or move a city to one of the probes.
import {yearModel} from "./mwl51-model.mjs";
import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const review="site/calendar/review/";
const load=file=>JSON.parse(readFileSync(file));
const regions=Object.assign({},...["mwl","france","belgium"].map(k=>load(review+k+"51.json").regions));
const paths={GB:"mwl51/uk",DE:"germany51/rows",FI:"finland51/rows",FR:"france51/rows",BE:"belgium51/rows"};
const names=["north","south","east","west"];
const delta=180/(6371*Math.PI);
const gap=(x,y)=>Math.abs((Math.round(x)-Math.round(y)+3600)%1440-720);
const result={};
for(const [code,region] of Object.entries(regions)){
 const rows=load("test-data/private/swarm/"+paths[code]+".json");
 const zone={GB:0,DE:60,FI:120,FR:60,BE:60}[code];
 const output=result[code]={};
 for(const city of region.cities){
  const {latitude,longitude,height,id}=city;
  const dl=delta/Math.cos(latitude*Math.PI/180);
  const runs=[[0,0],[delta,0],[-delta,0],[0,dl],[0,-dl]].map(([dy,dx])=>
   yearModel({...city,latitude:latitude+dy,longitude:longitude+dx},2010,height).list);
  const totals=output[id]={};
  for(const [k,key] of [[0,"fajr"],[5,"isha"]]){
   const counts=totals[key]={n:0,within:0,missMarked:0,missUnmarked:0,sensitive:0,sensitiveMiss:0,maxChange:0,
    probes:Object.fromEntries(names.map(dir=>[dir,{gain:0,lost:0}]))};
   for(const row of rows[city.name]){
    const i=(Date.parse(row[0])-Date.UTC(2010,0,1))/86400000;
    const raw=code==="FI"?row[k+2]:row[2][k];
    const clock=code==="GB"?row[1][k]:/\d\d:\d\d$/.test(raw)?Number(raw.slice(-5,-3))*60+Number(raw.slice(-2)):null;
    if(clock===null)continue;
    const offset=zone+(i>=86&&i<303?60:0);
    const [base,...other]=runs.map(r=>Math.round(r[i][k])+offset);
    const hit=gap(base,clock)<=3;
    counts.n++;
    if(hit)counts.within++;
    else if(raw.includes("#"))counts.missMarked++;
    else counts.missUnmarked++;
    const change=Math.max(...other.map(m=>gap(m,base)));
    counts.maxChange=Math.max(counts.maxChange,change);
    if(change>3){counts.sensitive++;if(!hit)counts.sensitiveMiss++}
    for(const [j,value] of other.entries()){
     const match=gap(value,clock)<=3;
     if(match!==hit)counts.probes[names[j]][hit?"lost":"gain"]++;
    }
   }
   assert.deepEqual([counts.n,counts.within],[city.events[k].n,city.events[k].trial[3]]);
  }
 }
}
writeFileSync(review+"mwl52.json",JSON.stringify(result,null,2)+"\n");
