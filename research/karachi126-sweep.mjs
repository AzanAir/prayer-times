import {readFileSync as read,writeFileSync as write} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {createCatalogCalculator as before} from "../test-data/private/swarm/karachi126/before/index.js";
import {createCatalogCalculator as after,calculateDawatDhuhrTrial as trial} from "../dist/index.js";
import first from "../site/calendar/review/karachi125-pair.json" with {type:"json"};
import more from "../site/calendar/review/karachi126.json" with {type:"json"};
const transfer=process.argv.includes("--transfer");
const added=transfer?JSON.parse(read("site/calendar/review/karachi145.json")).rows:[];
const locations=JSON.parse(read("../location-catalog/locations.json"));
assert.equal(locations.length,8490);
const a=before(locations),b=after(locations);
const dates=["2028-03-20","2028-06-21","2028-09-22","2028-12-21"];
for(const p of locations)for(const date of dates)for(const madhab of ["standard","hanafi"]){
 const opts={method:"karachi",date,madhab};
 assert.deepEqual(b(p.id,opts),a(p.id,opts));
}
const rows=[];
for(const [i,p] of [...first,...more.rows,...added].entries()){
 const site=p.city.toLowerCase().replace("-and-","-");
 const file=i===0?"125/table":i===1?"125/second":(i>=6?"145/":"126/")+p.file;
 const raw=read("test-data/private/swarm/karachi"+file+".json");
 assert.equal(createHash("sha256").update(raw).digest("hex"),i<2?p.digest:p.table);
 const table=JSON.parse(raw);
 const times=[],losses=[];
 let max=0,exact=0;
 for(const [md,t] of Object.entries(table)){
  const date="2028-"+md;
  const event=trial({date,site});
  assert.ok(event.estimated&&event.dayOffset===0);
  const x=event.utcMinute-Date.parse(date)/60000+300;
  const diff=x*60-t[3];
  max=Math.max(max,Math.abs(diff));
  if(x===Math.round(t[3]/60))exact++;
  else losses.push({md,diff});
  times.push([date,event.time]);
 }
 rows.push({site,days:times.length,max,exact,losses,digest:createHash("sha256").update(JSON.stringify(times)).digest("hex")});
}
console.log(rows.map(r=>[r.site,r.max,r.exact]));
write(transfer?"site/calendar/review/karachi145-sweep.json":"site/calendar/review/karachi126-sweep.json",JSON.stringify({locations:locations.length,dates,madhabs:2,rows})+"\n");
