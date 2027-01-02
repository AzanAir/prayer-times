import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {calculatePrayerEvents as calc} from "../dist/index.js";

const report = JSON.parse(readFileSync(new URL("../site/calendar/review/mwl67.json", import.meta.url)));
const minute = e => parseInt(e.time)*60 + Number(e.time.slice(3)) + 1440*e.dayOffset;

test("Atlanta Ramadan calendars preserve both MWL predictions and Hanafi controls", () => {
  assert.deepEqual(report.keys, ["fajr","sunrise","dhuhr","asr","maghrib","isha"]);
  assert.deepEqual(report.years.map(r => [r.year,r.declared]), [
    [2021,true],[2023,true],[2024,true],[2025,true],[2026,false]
  ]);
  for (const r of report.years) {
    const predictions = [];
    for (let i=0; i<30; i++) {
      const date = new Date(Date.parse(r.start)+86400000*i).toISOString().slice(0,10);
      if (i===29) assert.equal(date,r.end);
      for (const [id,p] of Object.entries(report.points)) {
        const options = {...p,date,method:"mwl"};
        const base = calc(options);
        assert.deepEqual(base,calc({...options,madhab:"standard"}));
        predictions.push([date,id,...report.keys.map(k => minute(base[k])),minute(calc({...options,madhab:"hanafi"}).asr)]);
      }
    }
    assert.equal(createHash("sha256").update(JSON.stringify(predictions)).digest("hex"),r.engine,String(r.year));
  }
});

test("Al-Farooq sunset offset only explains the four labeled schedules", () => {
  assert.deepEqual(report.years.filter(r=>r.declared).flatMap(r=>r.misses),[
    {date:"2025-03-30",key:"fajr",delta:-4}
  ]);
  for (const id of Object.keys(report.points)) {
    const labeled = report.declared[id], control = report.other[id];
    assert.equal(labeled.days,120);
    assert.deepEqual(labeled.base.map(x=>x[3]),[119,120,120,120,id==="mosque"?9:15,120]);
    assert.deepEqual(labeled.plusFive.map(x=>x[3]),[119,120,120,120,120,120]);
    assert.ok(labeled.loss.flat().every(x=>x===0));
    assert.equal(labeled.hanafi[3],0);
    assert.equal(control.days,30);
    assert.ok(control.base.every(x=>x[1]===30));
    assert.deepEqual(control.loss[4],[17,30,30,30]);
    for (const summary of [labeled,control]) {
      const years = report.years.filter(r=>r.declared===(summary===labeled));
      for (const field of ["base","plusFive","loss"]) {
        for (const [i,row] of summary[field].entries()) {
          if (i!==4) assert.deepEqual(summary.base[i],summary.plusFive[i]);
          for (const [j,count] of row.entries()) {
            assert.equal(count,years.reduce((sum,r)=>sum+r[id][field][i][j],0));
          }
        }
      }
    }
  }
});
