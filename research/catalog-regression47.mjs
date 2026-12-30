// npm run build, then pass the path to the saved eb59cae dist/index.js.
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {createCatalogCalculator,methods} from "../dist/index.js";
const prior=await import(pathToFileURL(resolve(process.argv[2])).href);
const rows=JSON.parse(readFileSync("../location-catalog/locations.json"));
assert.equal(new Set(rows.map(r=>r.id)).size,8490);
assert.deepEqual(methods,prior.methods);
const before=prior.createCatalogCalculator(rows),after=createCatalogCalculator(rows);
const dates=["2026-03-20","2026-06-21","2026-09-22","2026-12-21","2028-02-29"];
const result={baseline:"eb59cae4f1a3822fd12e4bb948500ce8a775e378",locations:rows.length,
 catalog:createHash("sha256").update(JSON.stringify(rows)).digest("hex"),dates,methods:{},annual:{}};
function calc(fn,id,options){
 try{return fn(id,options);}
 catch(e){if(e instanceof RangeError&&e.message.startsWith("local_prayer_"))return e.message;throw e;}
}
function check(method,locations,dates){
 const stats={checked:0,unavailable:0,changed:{}};
 const opts=method==="diyanet-experimental"?{method,diyanetProfile:"world",polar:"seasonal"}:
  {method,madhab:method==="karachi"?"hanafi":"standard"};
 for(const {id} of locations)for(const date of dates){
  const options={...opts,date};
  const a=calc(before,id,options),b=calc(after,id,options);
  stats.checked++;
  if(typeof a==="string"||typeof b==="string"){
   assert.equal(a,b);stats.unavailable++;continue;
  }
  let prev=-Infinity;
  for(const key of Object.keys(a)){
   const x=a[key],y=b[key];
   // Diyanet uses two names for dawn. Its six distinct events must still be ordered.
   assert.ok(Number.isInteger(y.utcMinute));
   if(key==="fajr"&&method==="diyanet-experimental")assert.equal(y.utcMinute,b.imsak.utcMinute);
   else assert.ok(y.utcMinute>prev,[id,date,method,key].join(" "));
   prev=y.utcMinute;
   if(x.utcMinute===y.utcMinute&&x.time===y.time&&x.dayOffset===y.dayOffset&&x.estimated===y.estimated)continue;
   const q=id==="NPZJS"&&method==="qatar"&&/^202[56]-/.test(date)&&["maghrib","isha"].includes(key);
   const k=id==="PLL9H"&&method==="jakim"&&/^202[2-7]-/.test(date)&&key==="isha";
   const g=id==="26TG9"&&method==="tunisia"&&/^202[5-7]-/.test(date)&&["imsak","fajr","sunrise","maghrib","isha"].includes(key);
   assert.ok(q||k||g,[id,date,method,key].join(" "));
   if(q)assert.ok([2,3].includes(y.utcMinute-x.utcMinute));
   const field=id+"."+key;
   stats.changed[field]=(stats.changed[field]??0)+1;
  }
 }
 return stats;
}
for(const method of [...methods,"diyanet-experimental"]){
 result.methods[method]=check(method,rows,dates);
 console.log(method,result.methods[method]);
}
for(const [country,method] of [["MY","jakim"],["QA","qatar"],["TN","tunisia"]]){
 const annual=Array.from({length:365},(_,i)=>new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10));
 result.annual[method]=check(method,rows.filter(r=>r.countryCode===country),annual);
}
writeFileSync("site/calendar/review/catalog-regression47.json",JSON.stringify(result,null,2)+"\n");
