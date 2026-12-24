import test from "node:test";
import assert from "node:assert/strict";
import {trialYear, minimumNightDepth} from "../research/summer-trial.mjs";
import {experimentalMinutes} from "../dist/turkey.js";

const combined = {early:true, variable:true, symmetric:true};

test("seasonal engine preserves order and unchanged solar events across latitudes", () => {
  for (const year of [2027, 2028]) {
    for (let lat = 40; lat <= 65; lat += 0.25) {
      const lon = lat < 50 ? -123 : 25;
      const {start, rows} = trialYear(year, lat, lon, combined);
      assert.equal(rows.length, year === 2028 ? 366 : 365);
      const profile = minimumNightDepth(year,lat) <= 22.18 ? "seasonal-16" : "solar-16";
      const expected = rows.map((_, i) => experimentalMinutes(start+i,lat,lon,false,profile));
      let prev = -Infinity, previousTrial = -Infinity;
      rows.forEach((row,i) => {
        const day = start + i;
        const ref = experimentalMinutes(day,lat,lon,false);
        assert.deepEqual(ref, expected[i]);
        row.forEach((minute,j) => {
          assert(ref[j]>prev);
          const utc = Math.round(minute)+day*1440;
          assert(utc>previousTrial);
          previousTrial=utc;
          if (j===2 || j===3 || (lat<=46 && j!==0 && j!==5) || profile==="solar-16") assert.equal(utc,ref[j]);
          prev=ref[j];
        });
      });
    }
  }
});
