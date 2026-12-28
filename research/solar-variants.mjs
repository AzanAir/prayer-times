// Isolated sensitivity tests on a temporary copy of the compiled package.
// Run after npm run build with the path to the archived diyanet.jsonl.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { byCode } from "./continent-groups.mjs";

const source=new URL("../dist/",import.meta.url);
const code=readFileSync(new URL("turkey.js",source),"utf8");
const changes={
  geometry:["if (!forceSeasonal && depth > 22.18)",
    "const [dawn,,,,sunset,isha]=raw[peak].times; if (!forceSeasonal && depth>=18 && isha<=sunset+(1440+dawn-sunset)/3)"],
  time:["day - 10957.5","day - 45/86400 - 10957.5"],
  tilt:["A.apparentObliquityOfTheEcliptic(T, A.meanObliquityOfTheEcliptic(T))",
    `(A.meanObliquityOfTheEcliptic(T)+(9.2*Math.cos(deg*(125.04-1934.136*T))+
       0.57*Math.cos(2*deg*(280.4665+36000.7698*T))+
       0.1*Math.cos(2*deg*(218.3165+481267.8813*T))-
       0.09*Math.cos(2*deg*(125.04-1934.136*T)))/3600)`],
  coords:["    const T =", "lat=Math.round(lat*1000)/1000;lon=Math.round(lon*1000)/1000; const T ="],
  equation:["720 - 4 * (lon","720 - 0.00176 - 4 * (lon"]
};
const lines=readFileSync(process.argv[2],"utf8").trim().split(/\r?\n/);
assert.equal(lines.length,273587);
async function run(id,parts){
  const folder=mkdtempSync(tmpdir()+"/solar-test-");
  try{
    cpSync(source,folder,{recursive:true});
    writeFileSync(folder+"/package.json",'{"type":"module"}');
    let modified=code;
    for(const key of parts){
      const [from,to]=changes[key];
      assert.equal(modified.split(from).length,2);
      modified=modified.replace(from,to);
    }
    writeFileSync(folder+"/turkey.js",modified);
    const {calculateDiyanetEstimate:calc}=await import(pathToFileURL(folder+"/index.js"));
    const seen=new Set(), sites={};
    const totals=()=>({changed:0,loss:0,gain:0,exactDelta:0});
    const all=totals(),AS=totals(),OC=totals();
    for(const line of lines){
      const r=JSON.parse(line);
      seen.add(r.id);
      const e=calc({latitude:r.lat,longitude:r.lon,countryCode:r.country,timezone:r.tz,
        date:r.date,diyanetProfile:"world",polar:"seasonal"});
      for(const [i,k] of ["fajr","sunrise","dhuhr","asr","maghrib","isha"].entries()){
        const before=r.diff[i], after=before+e[k].utcMinute-Date.parse(r.date)/60000-r.utc[i];
        assert.ok(Number.isInteger(after));
        if(before===after)continue;
        const place=sites[r.id]??=totals();
        const area=byCode[r.country];
        for(const count of [all,place,area==="AS"?AS:area==="OC"?OC:null]){
          if(!count)continue;
          count.changed++;
          count.loss+=+(Math.abs(before)<=1&&Math.abs(after)>1);
          count.gain+=+(Math.abs(before)>1&&Math.abs(after)<=1);
          count.exactDelta+=+(after===0)-(before===0);
        }
      }
    }
    assert.equal(seen.size,750);
    if(id==="baseline")assert.equal(all.changed,0);
    return {id,all,AS,OC,affected:Object.keys(sites).length,
      crossings:Object.fromEntries(Object.entries(sites).filter(([,v])=>v.loss+v.gain))};
  }finally{rmSync(folder,{recursive:true,force:true});}
}
const results=[];
for(const [id,parts] of Object.entries({baseline:[],geometry:["geometry"],time:["time"],tilt:["tilt"],
   coords:["coords"],combined:["time","tilt","coords","equation"]})){
  const result=await run(id,parts);
  console.log(id,result.all,result.AS,result.OC);
  results.push(result);
}
writeFileSync(new URL("../site/calendar/review/solar-variants.json",import.meta.url),JSON.stringify(results)+"\n");
