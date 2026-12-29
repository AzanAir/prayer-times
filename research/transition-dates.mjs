// Recheck actual civil dates, not just clock faces. No printed calendar inputs.
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import assert from "node:assert/strict";
import {experimentalMinutes} from "../dist/turkey.js";
import {offsetResolver} from "../dist/timezone.js";
const points=JSON.parse(readFileSync("../location-catalog/locations.json")).filter(p=>p.latitude>=48&&p.latitude<=67);
assert.equal(points.length,3060);
const screen=JSON.parse(readFileSync("site/calendar/review/combined-screen.json"));
const out=[];
for(const {year,changed,sites} of screen){
 const start=Date.UTC(year,0,1)/86400000,end=Date.UTC(year+1,0,1)/86400000;
 const report={year,changed:0,sites:0,events:[0,0],previous:[0,0],next:[0,0],changedDate:[0,0],rows:[]};
 for(const p of points){
  const offset=offsetResolver(p.timezone);
  const series=joint=>Array.from({length:end-start},(_,i)=>experimentalMinutes(start+i,p.latitude,p.longitude,false,undefined,"seasonal",joint?offset:undefined,joint));
  const base=series(false),trial=series(true);
  let affected=false;
  for(let i=0;i<base.length;i++){
   const day=start+i;
   const civil=m=>Math.floor((m+offset(m))/1440)-day;
   if(base[i][0]===trial[i][0]&&base[i][5]===trial[i][5])continue;
   affected=true;
   report.changed++;
   for(const k of [0,5]){
    const a=base[i][k],b=trial[i][k],slot=k/5;
    if(a===b)continue;
    report.events[slot]++;
    report.previous[slot]+=+(civil(b)<0);
    report.next[slot]+=+(civil(b)>0);
    if(civil(a)===civil(b))continue;
    report.changedDate[slot]++;
    const prev=k===0?trial[i-1][5]:trial[i][4],next=k===0?trial[i][1]:trial[i+1][0];
    assert.ok(prev<b&&b<next);
    report.rows.push({id:p.id,date:new Date(day*86400000).toISOString().slice(0,10),k,a,b,from:civil(a),to:civil(b),prev,next});
   }
  }
  report.sites+=+affected;
 }
 assert.deepEqual([report.changed,report.sites],[changed,sites]);
 out.push(report);
 console.log(year,report.events,report.changedDate);
}
mkdirSync("test-data/private/swarm/day45",{recursive:true});
writeFileSync("test-data/private/swarm/day45/changes.json",JSON.stringify(out));
