import test from "node:test";
import assert from "node:assert/strict";
import {trialYear} from "../research/summer-trial.mjs";
import {experimentalMinutes} from "../dist/turkey.js";

const combined = {early:true, variable:true, symmetric:true};

test("disabled summer trial reproduces the engine and enabled trial preserves event order", () => {
  for (const year of [2027, 2028]) {
    for (let lat = 40; lat <= 65; lat += 0.25) {
      const lon = lat < 50 ? -123 : 25;
      const base = trialYear(year, lat, lon);
      const {start, rows} = trialYear(year, lat, lon, combined);
      assert.equal(rows.length, year === 2028 ? 366 : 365);
      let prev = -Infinity;
      rows.forEach((row,i) => {
        const day = start + i;
        const ref = experimentalMinutes(day,lat,lon,false);
        row.forEach((minute,j) => {
          assert.equal(Math.round(base.rows[i][j])+day*1440,ref[j]);
          const utc = Math.round(minute)+day*1440;
          assert(utc>prev);
          if (j===2 || j===3 || lat<=46) assert.equal(utc,ref[j]);
          prev=utc;
        });
      });
    }
  }
});
