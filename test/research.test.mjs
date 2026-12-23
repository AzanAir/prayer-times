import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(
  new URL("../site/results.js", import.meta.url),
  "utf8",
);
const cities = JSON.parse(
  source.slice(source.indexOf("["), source.lastIndexOf("]") + 1),
);

test("study preserves all scheduled slots and separates the January training period", () => {
  assert.equal(new Set(cities.map((r) => r.id)).size, 13);
  let total = 0,
    missing = 0;
  for (const { region, results } of cities) {
    assert.equal(Boolean(results.year.candidate), region === "EU");
    assert.ok(results.holdout.candidate);
    assert.ok(results.holdout.point && results.secondHalf.springFit);
    assert.ok(!results.year.point && !results.holdout.springFit);
    assert.ok(results.year.weekly);
    assert.equal(Boolean(results.dst), region === "EU");
    for (const [period, models] of Object.entries(results)) {
      for (const slots of Object.values(models)) {
        assert.equal(slots.length, 6);
        for (const [n, v, e, w, early, late, abs, max] of slots) {
          assert.equal(
            n,
            {
              year: 365,
              holdout: 334,
              secondHalf: 184,
              winter: 90,
              spring: 92,
              summer: 92,
              autumn: 91,
              ramadan: 29,
              dst: 2,
            }[period],
          );
          assert.equal(e + early + late, v);
          assert.ok(e <= w && w <= v && v <= n && max <= abs && abs <= max * v);
        }
      }
    }
    for (const [n, v] of results.year.raw) {
      total += n;
      missing += n - v;
      if (region === "TR") assert.equal(v, n);
    }
  }
  assert.equal(total, 28470);
  assert.equal(missing, 849);
});

test("every example in the guide matches both shadow rules", async () => {
  const { methods, calculatePrayerTimes } = await import(
    "@azanair/prayer-times"
  );
  const text = readFileSync(
    new URL("../site/examples.js", import.meta.url),
    "utf8",
  );
  const examples = JSON.parse(
    text.slice(text.indexOf("["), text.lastIndexOf("]") + 1),
  );
  assert.deepEqual(
    examples.map((x) => x.method),
    methods,
  );
  for (const { method, times, hanafi } of examples) {
    const input = {
      method,
      date: "2027-03-15",
      latitude: 41.007107,
      longitude: 28.972182,
      timezone: "Europe/Istanbul",
    };
    for (const madhab of ["standard", "hanafi"]) {
      const result = calculatePrayerTimes({ ...input, madhab });
      const expected = times.slice();
      if (madhab === "hanafi") expected[3] = hanafi;
      assert.deepEqual(
        ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"].map(
          (k) => result[k],
        ),
        expected,
      );
    }
  }
});

test("the 2027 seasonal replay excludes training dates and keeps coverage", () => {
  const europe = cities.filter((c) => c.region === "EU");
  const total = (key) => europe.reduce((n, r) => n + r.diagnostics[key], 0);
  assert.equal(total("centerDays"), 457);
  assert.equal(total("ratioCompatible"), 452);
  assert.equal(total("ishaAngleAvailable"), 113);
  let exact = 0;
  for (const { diagnostics, results } of europe) {
    for (const [n, valid, , within, , , , max] of diagnostics.phases) {
      assert.equal(n, 365 * 6);
      assert.equal(valid, n);
      assert.equal(within, n);
      assert.ok(max <= 1);
    }
    assert.ok(!results.year.forward && results.secondHalf.forward);
    for (const [n, valid, count, within] of results.year.segmented) {
      assert.equal(n, valid);
      assert.equal(within, n);
      exact += count;
    }
  }
  assert.equal(exact, 12805);
});

test("coordinate interval test accepts an exact synthetic calendar", async () => {
  const { coordinateBounds } = await import("../research/rounding.mjs");
  const { turkeyMinutes } = await import("../research/daily.mjs");
  const rows = Array.from({ length: 365 }, (_, i) => {
    const day = Date.UTC(2027, 0, i + 1) / 86400000;
    return {
      day,
      observed: turkeyMinutes(day, 41.007107, 28.972182).map(
        (x) => x - 1440 * day,
      ),
    };
  });
  const fit = coordinateBounds(rows);
  assert.equal(fit.conflict, null);
  assert.ok(fit.lower <= 41.007107 && fit.upper >= 41.007107);
  for (const { diagnostics: d } of cities.filter((c) => c.region === "TR")) {
    assert.ok(d.conflict === "longitude" ? d.noonSpan > 1 : d.lower > d.upper);
  }
});

test("every supported profile has a page and only the Diyanet comparison loads study data", async () => {
  const { methods } = await import("@azanair/prayer-times");
  const pages = [
    "index.html",
    "guide.html",
    "methods/index.html",
    "diyanet/index.html",
    ...methods.map((id) => "methods/" + id + ".html"),
    "diyanet/comparison.html",
  ];
  for (const path of pages) {
    const url = new URL("../site/" + path, import.meta.url);
    const html = readFileSync(url, "utf8");
    assert.equal(
      html.includes("results.js"),
      path === "diyanet/comparison.html",
      path,
    );
    assert.ok(html.includes("favicon.svg"), path);
    for (const [, asset] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (!asset.startsWith("https:") && !asset.startsWith("#"))
        readFileSync(new URL(asset, url));
    }
    const method = path.match(/^methods\/(?!index)(.+)\.html$/)?.[1];
    if (method) assert.ok(html.includes('data-method="' + method + '"'));
  }
});
