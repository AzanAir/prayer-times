import test from "node:test";
import assert from "node:assert/strict";
import {calculator,site} from "./calculator-helper.mjs";
import {calculateLondonTimetableTrial} from "../dist/index.js";

test("Southall repeated days remain in the full-year totals",()=>{
 const {anomalies,repeated,days}=JSON.parse(site("calendar/review/london60.json"));
 const {all}=JSON.parse(site("calendar/review/london51.json"));
 assert.equal(days,365);
 assert.equal(all.days,days);
 assert.deepEqual(anomalies.map(a=>a.date),[...new Set(all.differences.filter(d=>d.southall).map(d=>d.date))]);
 assert.equal(anomalies.length,15);
 assert.ok(anomalies.every(a=>a.officeAgrees && repeated.some(g=>g.includes(a.date))));
 assert.equal(anomalies.filter(a=>a.otherElm.length===1 && a.otherElm[0]<a.date && a.otherSouthall.includes(a.otherElm[0])).length,10);
 assert.deepEqual(anomalies.filter(a=>!a.otherElm.length && a.sameEleven.length===4).map(a=>a.date.slice(-2)),["22","23","24","26","29"]);
 assert.deepEqual([all.mwl[3][3],all.trial[3][3]],[358,357]);
});
test("London trial uses only date and Asr choice and restores the selected point",()=>{
 for(const lang of [false,true]){
  const {get}=calculator("?londonTrial=1",lang);
  const city=get("city").value;
  const draw=()=>get("settings").oninput({target:{id:"method",tagName:"SELECT"}});
  assert.equal(get("method").value,"london-local");
  assert.equal(get("city").disabled,true);
  for(const date of ["2023-01-01","2023-03-26","2023-10-29","2024-02-29","2024-03-31","2024-10-27","2025-01-01","2026-03-29","2026-10-25","2027-01-01","2032-12-31"])
   for(const madhab of ["standard","hanafi"]){
    get("date").value=date;get("rule").value=madhab;draw();
    assert.equal(get("answer").hidden,false);
    assert.match(get("caption").textContent,/M25.*Europe\/London/);
    assert.doesNotMatch(get("source").textContent,/latitude|longitude|timezone/);
    assert.match(get("source").textContent,/calculateLondonTimetableTrial/);
    assert.deepEqual([...get("times").innerHTML.matchAll(/<b>(\d\d:\d\d)<\/b>/g)].map(m=>m[1]),
      Object.values(calculateLondonTimetableTrial({date,madhab})).map(e=>e.time));
   }
  get("date").value="2033-01-01";draw();
  assert.equal(get("answer").hidden,true);
  assert.match(get("error").textContent,/2023–2032/);
  get("method").value="mwl";draw();
  assert.equal(get("city").disabled,false);
  assert.equal(get("city").value,city);
  assert.equal(get("rule").value,"hanafi");
  assert.match(get("source").textContent,/explainPrayerEvents/);
 }
});
test("Backdating the noon model loses ten one-minute Asr matches across two years",()=>{
 const {asr}=JSON.parse(site("calendar/review/london60.json"));
 assert.deepEqual(asr.map(({year,madhab,scores:s})=>[year,madhab,s[0].current,s[0].noon,s[1].lost]),[
  [2025,"standard",204,202,0],[2025,"hanafi",165,160,3],
  [2026,"standard",216,195,0],[2026,"hanafi",146,150,7]
 ]);
 for(const {scores} of asr){
  for(const s of scores)assert.equal(s.current-s.lost+s.gained,s.noon);
  assert.equal(scores[1].current,365);
  assert.equal(scores[3].noon,365);
 }
});
