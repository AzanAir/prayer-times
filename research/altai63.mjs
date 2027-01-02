import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {calculateDiyanetEstimate as calc} from "../dist/index.js";
const read=path=>JSON.parse(readFileSync(path));
const folder="site/calendar/review/";
const zoneData=read("test-data/private/swarm/altai63/compiled.json");
const archive=readFileSync("test-data/private/swarm/paired6/diyanet-2027.json");
const digest=createHash("sha256").update(archive).digest("hex");
assert.equal(digest,"8de6a5bf3ba0acf3199c13232d509a446174efa9c065f1737a5d5caba5a86390");
const id="AP9XQ",point=read("../location-catalog/locations.json").find(p=>p.id===id);
const {num,current,old}=JSON.parse(archive)[id];
assert.equal(num,15521);
assert.deepEqual(current,old);
assert.ok(!read(folder+"verified-clocks.json").sites.some(s=>s.id===id));
const offset=zone=>{
 const years=zoneData.offsets[zone];
 assert.equal(Object.keys(years[2027]).length,1);
 return Number(Object.keys(years[2027])[0]);
};
const east=offset(point.timezone),west=offset("Asia/Hovd");
assert.deepEqual([east,west],[480,420]);
const keys=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const histogram=()=>keys.map(()=>[0,0,0]);
const report={id,digest,zoneData,keys,histogram:histogram(),months:[],impact:[]};
const hash=createHash("sha256");
for(const [i,[date,...clocks]] of current.entries()){
 const instant=Date.UTC(2027,0,i+1);
 assert.equal(date,new Date(instant).toISOString().slice(0,10));
 assert.equal(clocks.length,6);
 const options={...point,date,diyanetProfile:"world",polar:"seasonal"};
 const baseline=calc(options), moving=calc({...options,diyanetDawnTransition:"moving-sun-first"});
 const month=new Date(instant).getUTCMonth();
 const monthRow=report.months[month]??={days:0,histogram:histogram()};
 monthRow.days++;
 for(const [j,key] of keys.entries()){
  const t=baseline[key].utcMinute;
  assert.equal(t,moving[key].utcMinute);
  const local=parseInt(clocks[j])*60+Number(clocks[j].slice(-2));
  const gap=t-instant/60000+east-local;
  assert.ok([59,60,61].includes(gap));
  assert.equal(gap-60,t-instant/60000+west-local);
  monthRow.histogram[j][gap-59]++;
  report.histogram[j][gap-59]++;
 }
 hash.update([date,...keys.map(k=>baseline[k].utcMinute)].join(",")+"\n");
}
report.predictions=hash.digest("hex");
for(const tolerance of [1,2,3]){
 const control=read(folder+"world62"+(tolerance===1?"":"-"+tolerance)+".json");
 const row=control.exceptions.find(r=>r.id===id);
 assert.equal(row.corrected,0);
 assert.equal(row.unresolvedHour,365);
 for(const scope of ["AS","world"])for(const model of ["reviewed","moving"]){
  const g=control.groups[scope];
  assert.ok(row[model].every(n=>n===0));
  const before=g[model].hits;
  const after=before.map(n=>n+row.days);
  const below=g[model].below;
  report.impact.push({tolerance,scope,model,days:g.days,before,after,below,ifInterpreted:below.map(n=>n-1)});
 }
}
writeFileSync(folder+"altai63.json",JSON.stringify(report,null,2)+"\n");
