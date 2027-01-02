// Isolate the location change from the local rule. Do not assign KTN02 to Kota Bharu.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { calculatePrayerEvents, createCatalogCalculator } from "../dist/index.js";
import cities from "./calculator-cities.json" with {type:"json"};
const calculate = createCatalogCalculator(cities);
const report = {};
const keys = ["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const zero = () => [0,0,0,0];
const minute = s => {
  assert.match(s,/^([01]\d|2[0-3]):[0-5]\d$/);
  return Number(s.slice(0,2))*60 + Number(s.slice(3));
};
for (const [method,source,id] of [["jakim","KTN01","PLL9H"],["tunisia","INM Gafsa","26TG9"],["qatar","NPZJS","NPZJS"]]) {
  const dir = "test-data/private/0.5.0/" + method + "/";
  const entries = JSON.parse(readFileSync(dir+"manifest.json")).entries;
  const {point,file,sha256,days} = entries.find(e=>e.point.id===source);
  const bytes = readFileSync(dir+file);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),sha256);
  const rows = bytes.toString().trim().split(/\r?\n/).slice(1);
  const seen = new Set();
  const events = keys.map(key=>({key,n:0,archive:zero(),standard:zero(),local:zero(),lost:zero(),gained:zero()}));
  for (const row of rows) {
    const [date,...clocks] = row.split(",");
    assert.equal(Number(clocks.pop()),0);
    assert.equal(clocks.length,6);
    assert(!seen.has(date)); seen.add(date);
    const archive = calculatePrayerEvents({...point,date,method});
    const standard = calculate(id,{method,date,catalogProfile:"standard"});
    const local = calculate(id,{method,date});
    for (const [i,r] of events.entries()) {
      if (!clocks[i]) continue;
      const delta = ({time,dayOffset})=>Math.abs(minute(time)+1440*dayOffset-minute(clocks[i]));
      const [a,b,c] = [archive,standard,local].map(e=>delta(e[r.key]));
      r.n++;
      for(let n=0;n<4;n++){
        r.archive[n]+=+(a<=n); r.standard[n]+=+(b<=n); r.local[n]+=+(c<=n);
        r.lost[n]+=+(b<=n&&c>n); r.gained[n]+=+(b>n&&c<=n);
      }
    }
  }
  assert.equal(seen.size,days);
  report[method]={source,id,days,events};
  for(const r of events) console.log(method,r.key,...[r.archive,r.standard,r.local,r.lost].map(x=>x.join("/")));
}
writeFileSync("site/calendar/review/catalog57.json",JSON.stringify(report,null,2)+"\n");
