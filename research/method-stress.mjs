// Offline integration stress. Run after building. Separate from provider comparisons.
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {resolve,join} from "node:path";
import {pathToFileURL} from "node:url";
import assert from "node:assert/strict";
import * as engine from "../dist/index.js";
import points from "./study-points.json" with {type:"json"};
const [baseline,output,...selected]=process.argv.slice(2);
const prior=await import(pathToFileURL(resolve(baseline)).href);
const rows=JSON.parse(readFileSync(new URL("../../location-catalog/locations.json",import.meta.url)));
assert.equal(new Set(rows.map(p=>p.id)).size,8490);
mkdirSync(output,{recursive:true});
const dates=["2026-03-20","2026-06-21","2026-09-22","2026-12-21","2028-02-29"];
const year=Array.from({length:365},(_,i)=>new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
function run(fn,opts){
  try{return fn(opts)}
  catch(e){if (!(e instanceof RangeError) || !e.message.startsWith("local_prayer_")) throw e;return e.message}
}
const all={};
for(const method of selected.length?selected:["diyanet",...engine.methods]){
  assert.ok(method==="diyanet" || engine.methods.includes(method));
  const diyanet=method==="diyanet";
  const name=diyanet?"calculateDiyanetEstimate":"calculatePrayerEvents";
  const stats={method};
  for(const [sample,list,days] of [
    ["catalog",rows,dates],["high",rows.filter(p=>Math.abs(p.latitude)>=55),year],
    ["example",[points[method]],year]]){
    const s=stats[sample]={locations:list.length,days:days.length,checked:0,estimated:0,changed:0,failures:0,lost:0};
    for(const p of list)for(const date of days){
      const o=diyanet?{...p,date,diyanetProfile:"world",polar:"seasonal"}:{...p,date,method,madhab:method==="karachi"?"hanafi":"standard"};
      const a=run(prior[name],o),b=run(engine[name],o);
      s.checked++;
      if(typeof b==="string"){
        s.failures++;if(typeof a!=="string")s.lost++;
        continue;
      }
      const e=Object.values(b).slice(1);
      assert.equal(e.length,6);
      assert.ok(e.every((v,i)=>Number.isInteger(v.utcMinute)&&(!i||v.utcMinute>e[i-1].utcMinute)));
      if(e.some(v=>v.estimated))s.estimated++;
      if(typeof a==="string" || Object.keys(b).some(k=>a[k].utcMinute!==b[k].utcMinute||a[k].time!==b[k].time||a[k].estimated!==b[k].estimated||a[k].dayOffset!==b[k].dayOffset))s.changed++;
    }
  }
  all[method]=stats;
  writeFileSync(join(output,method+".json"),JSON.stringify(stats,null,2)+"\n");
  console.log(method,stats.catalog.failures,stats.high.failures,stats.example.failures);
}

if(!selected.length)writeFileSync(new URL("../site/calendar/review/stress.json",import.meta.url),JSON.stringify(Object.fromEntries(Object.entries(all).sort(([a],[b])=>a.localeCompare(b))),null,2)+"\n");
