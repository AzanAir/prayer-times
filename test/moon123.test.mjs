import test from "node:test";
import assert from "node:assert/strict";
import {calculator} from "./calculator-helper.mjs";
import data from "../site/calendar/review/moon123.json" with {type:"json"};
const {rows,total,extra}=data;
import red from "../site/calendar/review/moon60.json" with {type:"json"};
test("Paired committee options preserve dates, city, standard Asr and raw clock controls",()=>{
 assert.equal(rows.length,23);
 assert.equal(new Set(rows.map(r=>r.id)).size,19);
 assert.equal(total.days,8398);
 assert.equal(rows.filter(r=>r.precomputed).length,12);
 assert.equal(extra.days,4382);
 assert.equal(total.corrected,2);
 assert.equal(total.printedRed[1],8396);
 for(const c of total.printed)assert.equal(c[1],8396);
 for(const [i,r] of rows.entries()){
  const source=red.records[i];
  assert.equal(r.redHash,source.sha256);
  assert.equal(r.redUrl,source.url);
  assert.equal(r.url,r.redUrl.replace("method=2&both=false","method=0&both=true"));
  assert.equal(r.days,source.days);
  assert.deepEqual(r.red,source.red[5]);
  assert.deepEqual(r.cross,source.point[5]);
  assert.ok(r.example.minutes>3&&r.example.date.startsWith(r.year+"-"));
  for(const a of [...r.other,r.general,r.red,r.hanafi])assert.equal(a[1],r.days);
 }
 assert.equal(rows[0].cross[3],109);
 assert.equal(rows[0].loss,4);
 assert.equal(rows[0].gap,257);
});
test("Research examples retain the selected point, date and twilight in the calculator",()=>{
 for(const [i,r] of rows.entries())for(const k of ["general-standard","method-2"]){
  const {get}=calculator("?moonCity="+r.id+"&date="+r.example.date+"&moonProfile="+k,!!(i%2));
  const p=JSON.parse(get("source").textContent.match(/explainPrayerEvents\((\{[^)]*\})\);/)[1]);
  assert.equal(p.moonsightingProfile,k);
  assert.equal(p.madhab,"standard");
  assert.equal(p.date,r.example.date);
  for(const key of ["latitude","longitude","timezone"])assert.equal(p[key],red.records[i][key]);
 }
});
