import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { calculatePrayerEvents } from "../dist/index.js";

const r = JSON.parse(readFileSync(new URL("../site/calendar/review/mwl48.json", import.meta.url)));
const point = id => r.portal.find(p => p.id === id);

test("Minhaj keeps the Mecca exception and rejects the unconfirmed location", () => {
  assert.equal(r.date, "2026-12-30");
  assert.deepEqual(r.keys, ["fajr","sunrise","dhuhr","asr","maghrib","isha"]);
  assert.equal(new Set(r.portal.map(p => p.id)).size, 8);
  assert.deepEqual(r.rejected.map(p => [p.id, p.reason]), [["5U7J7","location-unconfirmed"]]);
  assert.equal(point("5U7J7"), undefined);
  assert.deepEqual(point("9TBAN").delta, [2,0,0,0,0,-16]);
  assert.deepEqual(point("9TBAN").umm, [0,0,0,0,0,0]);
  for (const [t,expected] of [[1,[7,8,8,8,8,7]],[3,[8,8,8,8,8,7]]]) {
    assert.deepEqual(r.keys.map((_,i) => r.portal.filter(p => Math.abs(p.delta[i]) <= t).length), expected);
  }
});

test("Minhaj and the local calendar remain distinct at Southall and the League office", () => {
  assert.deepEqual([point("southall").latitude,point("southall").longitude], [51.497428,-0.399292]);
  for (const id of ["southall","mwllo"]) assert.deepEqual(point(id).delta, [0,0,-1,0,0,0]);
  assert.deepEqual(point("southall").portalMinusMosque, [-22,4,-3,1,-2,18]);
  assert.deepEqual(point("mwllo").portalMinusMosque, [-24,3,-4,0,-3,17]);
});

test("Madrid seasonal local calendar keeps all 122 days and identifies three misses", () => {
  assert.deepEqual(r.portalMinusMadrid, [0,2,0,-1,-2,-1]);
  assert.deepEqual(r.madrid.map(d => d.month), [3,6,9,12]);
  assert.deepEqual(r.madrid.flatMap(d => d.misses), ["08","11","14"].map(day => ({
    date:"2026-09-"+day,event:"maghrib",minutes:-4
  })));
  assert.deepEqual(r.keys.map((_,i) => [0,1,2,3].map(t => r.madrid.reduce((n,d) => n+d.counts[i][t],0))), [
    [86,122,122,122],[2,101,122,122],[0,52,122,122],
    [0,52,122,122],[0,0,61,119],[0,64,115,122]
  ]);
  const {latitude,longitude,timezone} = point("STK4J");
  for (const d of r.madrid) {
    const hash = createHash("sha256");
    assert.equal(d.days, new Date(Date.UTC(2026,d.month,0)).getUTCDate());
    for (let i=1;i<=d.days;i++) {
      const date = new Date(Date.UTC(2026,d.month-1,i)).toISOString().slice(0,10);
      const e = calculatePrayerEvents({date,latitude,longitude,timezone,method:"mwl"});
      const times = r.keys.map(k => {
        assert.equal(e[k].dayOffset, 0);
        return parseInt(e[k].time)*60+Number(e[k].time.slice(-2));
      });
      hash.update(date+","+times.join(",")+"\n");
    }
    assert.equal(hash.digest("hex"), d.engine);
  }
});
