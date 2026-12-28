// Test the western aviation convention as a hypothesis, never as a tzdb override.
// ZMAT in Govi-Altai and ZMDN / ZMTL in Zavkhan report +7 in SUP 02/25.
// Two separate archive entries represent Uliastai. Also report equal city weights.
import { createInterface } from "node:readline";
import { createReadStream, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const changes = new Map([["AP9XQ","Altai"],["SCQ3F","Uliastai"],["X7QJT","Uliastai"]]);
const sites = new Map();
for await (const line of createInterface({input:createReadStream(process.argv[2])})) {
  const {country,id,tz,date,diff} = JSON.parse(line);
  if (country !== "MN") continue;
  const shift = changes.has(id) ? -60 : 0;
  if (shift) assert.equal(tz,"Asia/Ulaanbaatar");
  if (!sites.has(id)) sites.set(id,{id,tz,shift,days:0,baseline:Array(6).fill(0),trial:Array(6).fill(0)});
  const site = sites.get(id);
  assert.equal(site.tz,tz);
  assert.equal(date,new Date(Date.UTC(2027,0,1+site.days++)).toISOString().slice(0,10));
  assert.equal(diff.length,6);
  diff.forEach((value,i)=>{
    assert(Number.isInteger(value));
    site.baseline[i] += Number(Math.abs(value)<=1);
    site.trial[i] += Number(Math.abs(value+shift)<=1);
  });
}
assert.equal(sites.size,31);
for (const site of sites.values()) assert.equal(site.days,365);
const rows = [...changes].map(([id,city])=>({...sites.get(id),city}));
assert(rows.every(r=>r.shift===-60));
const summary = [...sites.values()].map(({id,baseline,trial})=>({id,baseline,trial}));
writeFileSync(new URL("../site/calendar/review/mongolia.json",import.meta.url),
  JSON.stringify({year:2027,source:"https://ais.mn/files/aip/eAIP/2025-11-13/html/eSUP/ZM-eSUP-25-02-en-MN.html",
  events:["fajr","sunrise","dhuhr","asr","maghrib","isha"],rows,summary},null,2)+"\n");
console.log(rows);
