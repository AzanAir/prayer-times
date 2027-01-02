import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { classify } from "../research/build-country-groups.mjs";
import examples from "../research/calculator-cities.json" with { type: "json" };
import { countryIshaAngle } from "../dist/country.js";
import { calculatePrayerEvents, createCatalogCalculator } from "@azanair/prayer-times";

const catalog = process.env.AZANAIR_CATALOG_URL || new URL("../../location-catalog/index.mjs", import.meta.url);
test("full catalog, generated angles, examples and ID lookup agree", {
  skip: !process.env.AZANAIR_CATALOG_URL && !existsSync(catalog) && "Run with the sibling location-catalog checkout",
}, async () => {
  const { locations, createCountryLookup } = await import(catalog);
  const regression = JSON.parse(readFileSync(new URL("../site/calendar/review/algeria-regression.json",import.meta.url)));
  assert.deepEqual(regression.sites,locations.filter(p=>p.countryCode==="DZ").map(p=>p.id));
  const groups = classify(locations);
  assert.equal(groups.size, 87);
  for (const [code, maximum] of groups)
    assert.equal(countryIshaAngle(code), maximum >= 45 ? 16 : 17, code);
  const lookup = createCountryLookup(locations);
  const byId = new Map(locations.map(row => [row.id, row]));
  const calculate = createCatalogCalculator(locations, lookup);
  for (const row of locations) {
    assert.equal(lookup(row.latitude, row.longitude), row.countryCode, row.id);
  }
  for (const sample of examples) {
    const row = byId.get(sample.id);
    for (const key of ["countryCode", "latitude", "longitude", "timezone"])
      assert.equal(row[key], sample[key], sample.id + " " + key);
  }
  for (const id of [...examples.map(x => x.id), "WQGBW", "QU2TK", "VYDN2", "3Y23L", "C984L"]) {
    const row = byId.get(id);
    const input = { date: "2027-03-21", method: "diyanet-experimental" };
    const { latitude, longitude, timezone } = row;
    const point = { latitude, longitude, timezone };
    const profiles = [{ ...input, diyanetProfile: "world", polar: "seasonal" }];
    if (["2BJ64","5QKY5","9QUML","Z9DYF"].includes(id))
      profiles.push({ ...profiles[0], date:"2027-06-21", diyanetDawnTransition:"moving-sun" });
    if (["2BJ64","5QKY5","9QUML","Z9DYF","7JHLD"].includes(id))
      profiles.push({ ...profiles[0], date:"2027-07-14", diyanetDawnTransition:"moving-sun-first" });
    if (row.countryCode === "MN" || ["5ACS4","XPNZV","25W9J","P2VDL","65ZLG","Y6DE7","JK84T","6Y6XR"].includes(id)) {
      // Western Mongolia and these calculator examples require the world profile.
      for (const location of [id, point])
        assert.throws(()=>calculate(location,input), /unsupported_profile/);
      assert.throws(()=>calculatePrayerEvents({...row,...input}), /unsupported_profile/);
    } else if (["TN","QA","MY","MA"].includes(row.countryCode)) {
      // Tunisian, Qatari, Moroccan and Malaysian examples are outside the regional Diyanet profile.
      for (const location of [id, point])
        assert.throws(() => calculate(location, input), /unsupported_profile/);
      assert.throws(() => calculatePrayerEvents({ ...row, ...input }), /unsupported_profile/);
      if (["NPZJS","26TG9"].includes(id)) profiles.push({date:"2028-03-21",method:id==="NPZJS"?"qatar":"tunisia"});
      else profiles.push(row.countryCode === "MA" ? {date:input.date,method:"morocco"} : row.countryCode === "MY" ? {date:input.date,method:"jakim"} : { date: input.date, method: "tunisia", regionalProfile: "tunis" });
    } else if (row.latitude < -48) {
      assert.throws(() => calculate(id, input), /unsupported_profile/);
      profiles.push({ ...profiles[0], diyanetSouthernTwilight: "last-dawn" });
    } else profiles.push(input);
    for (const options of profiles) {
      const expected = calculatePrayerEvents({ ...row, ...options });
      assert.deepEqual(calculate(id, {...options,catalogProfile:"standard"}), expected);
      assert.deepEqual(calculate(point, options), expected);
      const automatic = calculate(id, options);
      if (id === "PLL9H" && options.method === "jakim") {
        const { calculateJakim2027CatalogTrial } = await import("@azanair/prayer-times");
        const { events } = calculateJakim2027CatalogTrial({ date: options.date, location: row });
        assert.deepEqual(automatic, { ...expected, isha: events.isha });
      } else assert.deepEqual(automatic, expected);
    }
  }
});

test("world estimates cover every catalog point in four seasons and preserve existing results", {
  skip: !process.env.AZANAIR_CATALOG_URL && !existsSync(catalog) && "Run with the sibling location-catalog checkout",
}, async () => {
  const { locations } = await import(catalog);
  const calculate = createCatalogCalculator(locations);
  const countries = new Set();
  const north = new Set(locations.filter(p => p.latitude >= 45).map(p => p.countryCode));
  const { worldIshaAngle } = await import("../dist/country.js");
  const dates = ["2027-03-20", "2027-06-21", "2027-09-23", "2027-12-22"];
  const unresolved = new Map();
  for (const row of locations) {
    countries.add(row.countryCode);
    assert.equal(worldIshaAngle(row.countryCode, row.timezone), north.has(row.countryCode) ? 16 : 17);
    for (const date of dates) {
      const input = { date, method: "diyanet-experimental" };
      const label = row.id + " " + date;
      let prior;
      try {
        prior = calculate(row.id, input);
      } catch (error) {
        assert.match(error.message, /^(turkey_experimental_unsupported_profile|Unknown Diyanet country code|local_prayer_unresolved|local_prayer_outside_day)$/, label);
      }
      let events;
      try {
        events = calculate(row.id, { ...input, diyanetProfile: "world" });
      } catch (error) {
        assert.equal(error.message, "local_prayer_unresolved", label);
        assert.equal(prior, undefined, label);
        assert.ok(Math.abs(row.latitude) > 48, label);
        unresolved.set(row.countryCode, (unresolved.get(row.countryCode) ?? 0) + 1);
        continue;
      }
      if (prior) assert.deepEqual(events, prior, label);
      assert.equal(events.dhuhr.dayOffset, 0, label);
      assert.deepEqual(events.imsak, events.fajr, label);
      let previous = -Infinity;
      for (const key of ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"]) {
        const event = events[key];
        assert.ok(event.estimated && Number.isInteger(event.utcMinute) && event.utcMinute > previous, label);
        assert.ok(Math.abs(event.dayOffset) <= 1, label);
        previous = event.utcMinute;
      }
    }
  }
  assert.equal(countries.size, 204);
  assert.deepEqual(Object.fromEntries(unresolved), { AR: 2, CA: 2, CL: 1, FI: 5, NO: 12, RU: 11, SE: 8, SJ: 8 });
});

for (const year of [2019,2020,2021,2022,2023,2024,2025,2026]) test(`JAKIM ${year} accepts only the reviewed locations across the full catalog`, {
  skip: !process.env.AZANAIR_CATALOG_URL && !existsSync(catalog)
}, async () => {
  const { locations } = await import(catalog);
  const { calculateJakimCatalogTrial } = await import("@azanair/prayer-times");
  const { default: ids } = await import("../research/malaysia-ids.json", {with:{type:"json"}});
  const accepted = [];
  for (const location of locations) {
    const run = () => calculateJakimCatalogTrial({location,date:year+"-07-01"});
    const zone = ids[location.id]?.zone;
    if (!zone || year<({ "5U7J7":2019, SLKGC:2019, PLL9H:2022, D2ZTF:2023, "5AHSG":2023, "365FH":2023 }[location.id]??2025)) assert.throws(run,/Unsupported/);
    else {
      assert.equal(run().zone, zone);
      accepted.push(location.id);
    }
  }
  assert.equal(locations.length,8490);
  assert.equal(accepted.length,[2,2,2,3,6,6,31,31][year-2019]);
});
