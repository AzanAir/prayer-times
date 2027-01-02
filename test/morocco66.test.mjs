import assert from "node:assert/strict";
import test from "node:test";
import report from "../site/calendar/review/morocco66.json" with { type: "json" };

test("Khouribga September holdout excludes October controls and separates clock scales", () => {
  assert.deepEqual([report.id, report.height, report.controlDays, report.uniqueMatches], ["JPJKX",804,12,1]);
  assert.equal((Date.parse(report.end)-Date.parse(report.start))/86400000+1, 18);
  assert.equal(report.days, 18);
  assert.equal(report.end, "2026-09-30");
  assert.equal(report.sheetOffsetMinutes, 60);
  assert.equal(report.civilOffsetChange, "2026-09-20");
  assert.equal(report.offsetMismatchDays, 11);
  assert.deepEqual(report.rawCivilWithin3, [7,3,7,7,7,7]);
  assert.deepEqual(report.thresholds, [0,1,2,3]);
  assert.deepEqual(report.base.sunrise, [0,0,0,7]);
  assert.deepEqual(report.trialSunrise, [13,18,18,18]);
  assert.deepEqual([report.better, report.same, report.worse, report.maxBase, report.maxTrial], [18,0,0,4,1]);
  for (const k of ["fajr","dhuhr","asr","maghrib","isha"]) assert.equal(report.base[k][2], 18);
});
