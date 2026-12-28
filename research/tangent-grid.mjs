import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { refinedCrossing, twilightCrossing } from "../dist/dawn-crossing.js";

const rows = readFileSync(process.argv[2], "utf8").trim().split(/\r?\n/);
const bands = {};
const seen = new Set();
for (const row of rows) {
  const [day, lat, lon, evening, depth, time] = row.split(",");
  const event = +evening ? "isha" : "fajr";
  const offset = Math.round((depth - (+evening ? 17 : 18)) * 7200) / 2;
  const key = [day,lon,event,offset].join("/");
  assert.ok(!seen.has(key) && [0.5,1.5,5,35].includes(Math.abs(offset)));
  seen.add(key);
  assert.equal(time !== "", offset > 0);
  const band = bands[Math.abs(offset)] ??= {cases:0, priorUncertain:0, uncertain:0,
    referenceCrossings:0, crossings:0, within60s:0, falsePositive:0, falseNegative:0, maxDepthErrorArcsec:0};
  const args = [+day,+lat,+lon,event];
  const result = refinedCrossing(...args);
  band.cases++;
  band.priorUncertain += twilightCrossing(...args).status === "uncertain";
  band.uncertain += result.status === "uncertain";
  band.maxDepthErrorArcsec = Math.max(band.maxDepthErrorArcsec, Math.abs(result.depth-depth)*3600);
  if (time) band.referenceCrossings++;
  if (result.status === "crossing") {
    band.crossings++;
    if (!time) band.falsePositive++;
    else if (Math.abs(Math.round(result.crossing)-Number(time)) <= 1) band.within60s++;
  } else if (result.status === "absent" && time) band.falseNegative++;
}
assert.equal(seen.size,9600);
console.table(bands);
writeFileSync("site/calendar/review/tangent-grid.json", JSON.stringify({source:"PyEphem 4.2.1",cases:rows.length,bands,officialComparisons:0},null,2)+"\n");
