import {sets,keys,days,error} from "./moon107-plan.mjs";
import {writeFileSync as write} from "node:fs";
import {calculatePrayerEvents as old} from "../test-data/private/swarm/moon107/before/index.js";
import {calculatePrayerEvents as retain} from "../test-data/private/swarm/moon107/retain/index.js";
import {calculatePrayerEvents as fine} from "../test-data/private/swarm/moon107/fine/index.js";
import {calculatePrayerEvents as both} from "../test-data/private/swarm/moon107/both/index.js";
import {calculatePrayerEvents as guarded} from "../test-data/private/swarm/moon108/before/index.js";
const rows=[];
for(const madhab of ["standard","hanafi"]){
 const trials=Object.keys({retain,fine,both,guarded}).map(model=>({model,madhab,events:keys.map(key=>({key,changes:0,missing:0,better:0,worse:0,gain3:0,loss3:0}))}));
 for(const r of sets)for(const {q,ref} of days(r,madhab)){
  if(!["01","02","11","12"].includes(q.date.slice(5,7)))continue;
  const a=old(q);
  if(!a.maghrib.estimated)continue;
  for(const trial of trials){
   const b=({retain,fine,both,guarded})[trial.model](q);
   for(const [i,key] of keys.entries()){
    if(a[key].utcMinute===b[key].utcMinute)continue;
    const x=error(a[key],ref[i]),y=error(b[key],ref[i]),e=trial.events[i];
    if(x===null){e.missing++;continue}
    e.changes++;e.better+=+(y<x);e.worse+=+(y>x);
    e.gain3+=+(x>3&&y<=3);e.loss3+=+(x<=3&&y>3);
   }
  }
 }
 rows.push(...trials);
}
for(const r of rows)console.log(r.model,r.madhab,r.events.map(e=>e.worse),r.events.map(e=>e.loss3));
write("site/calendar/review/moon107-variants.json",JSON.stringify(rows,null,2)+"\n");
