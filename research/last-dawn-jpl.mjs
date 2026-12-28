// Isolate edge changes in a temporary build. Never modify the installed engine.
import assert from "node:assert/strict";
import {cpSync,readFileSync,writeFileSync,mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {pathToFileURL} from "node:url";
import {solar} from "./summer-trial.mjs";
import {byCode} from "./continent-groups.mjs";
const [archive,ephemeris,verification]=process.argv.slice(2);
const second=JSON.parse(readFileSync(verification));
const {sites,declination}=JSON.parse(readFileSync(ephemeris));
const start=Date.UTC(2027,0,1)/86400000;
const records=readFileSync(archive,"utf8").trim().split(/\r?\n/).map(x=>JSON.parse(x));
const locations=new Map(records.map(r=>[r.id,r]));
assert.equal(records.length,273587);assert.equal(locations.size,750);
assert.equal(Object.keys(sites).length,225);
const angle=Math.PI/180;
function fixed(lat,lon,i){
  const phi=lat*angle,dec=declination[i]*angle;
  const noon=solar(start+i,lat,lon,16).times[2]-5;
  return noon-4/angle*Math.acos((Math.sin(-18*angle)-Math.sin(phi)*Math.sin(dec))/(Math.cos(phi)*Math.cos(dec)));
}
const changes={utc:{},actual:{},ephem:{}},edges=[];
for(const [id,p] of Object.entries(sites)){
 const {lat,lon,country}=locations.get(id);
 const raw=declination.map((_,i)=>solar(start+i,lat,lon,16));
 const missing=raw.flatMap((r,i)=>Number.isFinite(r.times[0])?[]:[i]);
 const baseline=missing.length?[missing[0],missing.at(-1)]:null;
 if(!p.actual){assert.equal(baseline,null);assert.equal(p.utc,null);continue;}
 assert(baseline&&p.utc);
 const row={id,region:byCode[country],baseline,utc:p.utc,actual:p.actual,margins:p.margins};
 const check=second[id];
 assert.equal(check.margins.length,4);
 check.margins.forEach((v,i)=>assert.equal(Math.sign(v),Math.sign(p.margins[i])));
 row.deltaSeconds=check.crossings.map((value,i)=>{
   assert(Number.isFinite(value));
   return Number(((value-p.crossings[i])*60).toFixed(4));
 });
 edges.push(row);
 for(const mode of ["utc","actual"]){
   const key=lat+","+lon;
   const [first,last]=p[mode],patch={};
   for(const [k,i] of [first-1,last+1].entries()){
     if(p[mode][k]===baseline[k])continue;
     assert.equal(Math.abs(p[mode][k]-baseline[k]),1);
     const value=mode==="utc"?fixed(lat,lon,i):p.crossings[k];
     assert.ok(Number.isFinite(value));
     patch[i]=value;
     patch[k?last:first]=null;
   }
   if(Object.keys(patch).length){
     changes[mode][key]=patch;
     if(mode==="actual"){
       const alternate={...patch};
       if(first!==baseline[0])alternate[first-1]=check.crossings[0];
       if(last!==baseline[1])alternate[last+1]=check.crossings[1];
       changes.ephem[key]=alternate;
     }
   }
 }
}
const totals=()=>({changed:0,lost:0,gained:0,exactLost:0,exactGained:0});
async function run(mode){
 const folder=mkdtempSync(tmpdir()+"/last-dawn-");
 try{
  cpSync(new URL("../dist/",import.meta.url),folder,{recursive:true});
  writeFileSync(folder+"/package.json",'{"type":"module"}');
  const src=readFileSync(folder+"/turkey.js","utf8");
  const needle="const rows = raw.map";
  assert.equal(src.split(needle).length,2);
  const code="const edgeChanges="+JSON.stringify(changes[mode]??{})+";\n"+src.replace(needle,`
    if(year===2027){
      for(const [i,t] of Object.entries(edgeChanges[lat+","+lon]??{}))raw[i].times[0]=t??NaN;
    }
    `+needle);
  writeFileSync(folder+"/turkey.js",code);
  const {calculateDiyanetEstimate:calc}=await import(pathToFileURL(folder+"/index.js"));
  const result={mode,all:totals(),AS:totals(),OC:totals(),events:{fajr:totals(),isha:totals()},sites:{}};
  for(const r of records){
   const row=calc({latitude:r.lat,longitude:r.lon,timezone:r.tz,countryCode:r.country,
    date:r.date,diyanetProfile:"world",polar:"seasonal"});
   for(const [k,name] of ["fajr","sunrise","dhuhr","asr","maghrib","isha"].entries()){
    const delta=row[name].utcMinute-Date.parse(r.date)/60000-r.utc[k];
    if(delta===0)continue;
    assert.ok(k===0||k===5);
    const before=r.diff[k],after=before+delta;
    const site=result.sites[r.id]??=totals();
    for(const entry of [result.all,result[byCode[r.country]],result.events[name],site]){
      if(!entry)continue;
      entry.changed++;
      entry.lost+=+(Math.abs(before)<=1&&Math.abs(after)>1);
      entry.gained+=+(Math.abs(before)>1&&Math.abs(after)<=1);
      entry.exactLost+=+(before===0);
      entry.exactGained+=+(after===0);
    }
   }
  }
  console.log(mode,result.all,result.AS);
  return result;
 }finally{rmSync(folder,{recursive:true,force:true});}
}
assert.equal((await run("baseline")).all.changed,0);
const trials=[await run("utc"),await run("actual"),await run("ephem")];
writeFileSync(new URL("../site/calendar/review/last-dawn-jpl.json",import.meta.url),
 JSON.stringify({locations:locations.size,days:records.length,north:Object.keys(sites).length,edges,trials})+"\n");
