import {readFileSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {calculatePrayerEvents,calculateMoscowTimetableTrial} from "../dist/index.js";
const path="site/calendar/review/";
const {hashes,summers}=JSON.parse(readFileSync(path+"moscow61.json"));
const read=file=>{
 const raw=readFileSync("test-data/private/swarm/"+file);
 if(!file.endsWith(".csv"))assert.equal(createHash("sha256").update(raw).digest("hex"),hashes[file.split("/").at(-1)]);
 return raw.toString().trim();
};
const data=read("moscow61/jpl.csv").split("\n");
assert.equal(data.length,122);
const keys=summers[0].scores.map(s=>s.key);
const stats=()=>({exact:0,one:0,three:0,lost:0,gained:0,worse:0});
const result=[];
for(const {year,scores} of summers){
 const ref=[read("moscow61/jun"+year%100+".txt"),year===2023?read("moscow61/jul23.txt"):read("russia51/2024.txt").split("\n0701\n")[1]].join("\n").split("\n");
 assert.equal(ref.length,61);
 const rows=keys.map(key=>({key,selected:stats(),fixed:stats(),moving:stats(),sameMinute:0,maxSeconds:0}));
 const misses=[];
 for(const [i,line] of ref.entries()){
  const [date,...values]=data.shift().split(",");
  assert.equal(date,new Date(Date.UTC(year,5,i+1)).toISOString().slice(0,10));
  assert.equal(values.length,12);
  const target=line.split(" ").map(v=>Number(v.slice(0,2))*60+Number(v.slice(-2)));
  const base=calculatePrayerEvents({latitude:55.741469,longitude:37.615561,timezone:"Europe/Moscow",method:"russia",date});
  const trial=calculateMoscowTimetableTrial({date});
  const selected=calculateMoscowTimetableTrial({date,mode:"retain-close"});
  const minute=e=>e.utcMinute-Date.parse(date)/60000+180;
  for(const [j,row] of rows.entries()){
   const key=row.key,baseline=minute(base[key]),local=minute(selected[key]);
   const before=Math.abs(local-target[j]);
   const delta=Math.abs(minute(trial[key])-Number(values[j]));
   row.maxSeconds=Math.max(row.maxSeconds,Math.round(delta*600)/10);
   row.sameMinute+=+(minute(trial[key])===Math.round(values[j]));
   const retain=n=>Math.abs(baseline-Math.round(n))<=1?baseline:Math.round(n);
   const models={selected:local,fixed:retain(values[j]),moving:retain(values[j+6])};
   if(before>1)misses.push({date,key,errors:Object.values(models).map(v=>v-target[j])});
   for(const [k,v] of Object.entries(models)){
    const d=Math.abs(v-target[j]),r=row[k];
    r.exact+=+(d===0);r.one+=+(d<=1);r.three+=+(d<=3);
    r.lost+=+(before===0&&d>0);r.gained+=+(before>0&&d===0);r.worse+=+(d>before);
   }
  }
 }
 for(const [i,r] of rows.entries())assert.deepEqual([r.selected.exact,r.selected.one,r.selected.three],[...scores[i].selected.slice(0,2),scores[i].selected[3]]);
 result.push({year,rows,misses});
}
writeFileSync(path+"moscow-motion61.json",JSON.stringify(result,null,2)+"\n");
for(const r of result)console.log(r.year,r.rows.map(v=>[v.key,v.sameMinute,v.maxSeconds,v.selected.one,v.fixed.one,v.moving.one,v.moving.lost,v.moving.gained].join(" ")));
