// Fixed national calendar vs local point calculations. These are repeated
// references, never four independent timetables.
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {calculatePrayerEvents as calc,calculateSingaporeTimetableTrial as trial} from "../dist/index.js";
const lines=name=>readFileSync(process.argv[2]+"/"+name+".csv","utf8").trim().split("\n");
const published=[2024,2025,2026,2027].flatMap(y=>lines("sgverify"+y));
const physical=lines("sgnoon");
assert.equal(published.length,1461);assert.equal(physical.length,published.length);
const sites=[
 ["Tuas Link",1.34028,103.636806,"https://en.wikipedia.org/wiki/Tuas_Link_MRT_station"],
 ["Example",1.3521,103.8198],
 ["QWGZH",1.28967,103.85007],
 ["Changi Airport",1.35750,103.98833,"https://en.wikipedia.org/wiki/Changi_Airport_MRT_station"]
];
const minute=s=>parseInt(s)*60+Number(s.slice(-2));
const method=()=>({exact:0,within:0,exactLost:0,lost:0,before:0,min:Infinity,max:-Infinity});
const output=sites.map(([name,latitude,longitude,url])=>({name,latitude,longitude,url,days:0,
 base:method(),point:method(),reference:method(),printed:method()}));
for(const [i,line] of published.entries()){
 const [date,,,dhuhr]=line.split(",");
 const [d,...model]=physical[i].split(",");
 assert.equal(date,d);
 assert.equal(model.length,4);
 const ref=minute(dhuhr);
 const fixed=minute(trial({date}).dhuhr.time);
 for(const [j,row] of output.entries()){
  const {latitude,longitude}=row;
  const opts={latitude,longitude,timezone:"Asia/Singapore",date,method:"singapore"};
  const base=minute(calc(opts).dhuhr.time);
  const point=minute(calc({...opts,singaporeProfile:"upward"}).dhuhr.time);
  row.days++;
  for(const [k,v] of Object.entries({base,point,reference:fixed,printed:ref})){
   const r=row[k],delta=Math.round((v-Number(model[j]))*60000)/1000;
   assert.ok(Number.isFinite(delta));
   const ok=Math.abs(v-ref)<=1;
   r.exact+=+(v===ref);r.within+=+ok;
   r.lost+=+(Math.abs(base-ref)<=1&&!ok);
   r.exactLost+=+(base===ref&&v!==ref);
   r.before+=+(delta<0);r.min=Math.min(r.min,delta);r.max=Math.max(r.max,delta);
  }
 }
}
for(const r of output)console.log(r.name,[r.base,r.point,r.reference,r.printed].map(x=>[x.exact,x.within,x.lost,x.exactLost,x.before,x.min,x.max].join("/")).join(" "));
writeFileSync(new URL("../site/calendar/review/singapore-noon.json",import.meta.url),JSON.stringify(output,null,2)+"\n");
