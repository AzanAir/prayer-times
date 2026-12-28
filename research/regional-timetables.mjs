// Local files only. See research/method-source-audit.tr.md for dates and sources.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { calculatePrayerEvents } from "../dist/index.js";
import points from "./study-points.json" with {type:"json"};

const [directory, catalog] = process.argv.slice(2);
const read = file=>readFileSync(join(directory,file),"utf8");
const keys = ["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const dateAt = (start,i)=>new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10);
function minutes(clock) {
  assert.match(clock,/^(?:[01]?\d|2[0-3]):[0-5]\d$/);
  return parseInt(clock,10)*60 + Number(clock.slice(-2));
}
function compare(method,point,date,row) {
  assert.equal(row.length,keys.length);
  const events = calculatePrayerEvents({...point,method,date,madhab:"standard",ramadanNight:false});
  return keys.map((key,i)=>{
    const event=events[key];
    return 1440*event.dayOffset + minutes(event.time) - minutes(row[i]);
  });
}
function report(method,rows) {
  const within = a=>a.filter(x=>Math.abs(x)<=1).length;
  console.log(method,rows.length,"days",within(rows.flat()),"within one minute");
  keys.forEach((key,i)=>{
    const v=rows.map(row=>row[i]);
    console.log(key,Math.min(...v),Math.max(...v),within(v));
  });
}
for (const [method,start] of [["russia","2021-04-13"],["dubai","2026-02-18"]]) {
  const lines=read(method+".csv").trim().split(/\r?\n/);
  assert.equal(lines.length,30);
  report(method,lines.map((line,i)=>{
    const [date,...row]=line.split(",");
    assert.equal(date,dateAt(start,i));
    return compare(method,points[method],date,row);
  }));
}
const digests=[
  "426bec493cc934558c118051b443696734cba27ab4a1a2e7ebabccf117f62b3c",
  "17f3372351fc53c1bcf22d0bb32ffee5b0e13592c8e0950b6710a5150a63c9eb",
  "6616d96c807331cfd1fb720b036b83d79b57c402f7dcc2ce8962afca1e388f69"
];
const cities=JSON.parse(readFileSync(catalog,"utf8")).filter(p=>p.countryCode==="MA");
const rows=[];
for(const month of [10,11,12]) {
  const text=read(readdirSync(directory).find(name=>name.startsWith("horaires-2026-"+month+".js")));
  assert.equal(createHash("sha256").update(text).digest("hex"),digests[month-10]);
  // Parse the data payload without executing remote JavaScript.
  const table=JSON.parse(text.match(/\.push\((.*)\);\s*$/)[1]);
  assert.equal(table.fuseau,"GMT");
  assert.equal(table.annee,2026);
  assert.equal(table.mois,month);
  assert.deepEqual(table.cols,["Fajr","Chorouq","Dhuhr","Asr","Maghrib","Ishae"]);
  for(const city of cities) {
    const name=city.city.split(" ·")[0];
    const matches=table.villes.filter(v=>v.n===name);
    if(!matches.length && name==="سلا") continue;
    assert.equal(matches.length,1,name);
    const times=matches[0].h;
    assert.equal(times.length,new Date(Date.UTC(2026,month,0)).getUTCDate());
    times.forEach((row,i)=>rows.push(compare("morocco",city,dateAt("2026-"+month+"-01",i),row)));
  }
}
assert.equal(rows.length,15*92);
report("morocco",rows);
