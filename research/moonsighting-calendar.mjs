import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
export const minute=s=>{assert.match(s,/^([01]\d|2[0-3]):[0-5]\d$/);return Number(s.slice(0,2))*60+Number(s.slice(3))};
export function readCalendar(dir,{id,latitude,longitude,timezone},year,method,file=join(dir,"ms-"+id+"-"+year+"-"+method+".html"),rawPolar=false){
 const html=readFileSync(file,"utf8");
 assert.ok(html.includes("latitude is "+latitude+", the longitude is "+longitude+", and the timezone is "+timezone));
 for(const name of [String(year),method===2?"Asr(S)":"Asr(H)",method===2?"Isha(S)":method===1?"Isha(H)":"<th> Isha </th>"])assert.ok(html.includes(name),name);
 const rows=[...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(m=>
  [...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gis)].map(n=>n[1].replace(/<[^>]+>/g,"").trim())).filter(row=>row.length);
 assert.equal(rows.length,(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000);
 const rollovers=[];
 const days=rows.map((row,i)=>{
   const day=new Date(Date.UTC(year,0,i+1)),date=day.toISOString().slice(0,10);
   assert.equal(row.length,7);
   assert.equal(row[0].replace(/\s+/g," "),day.toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
   const clocks=row.slice(1).map(t=>rawPolar&&t==="-----"?null:minute(t));
   if(!rawPolar&&clocks[5]<clocks[4]){
     assert.ok(clocks[5]<180&&clocks[4]>=1080&&clocks[5]<clocks[0]);
     rollovers.push(date);
     clocks[5]+=1440;
   }
   return {date,clocks};
 });
 return {days,rollovers,sha256:createHash("sha256").update(html).digest("hex")};
}
