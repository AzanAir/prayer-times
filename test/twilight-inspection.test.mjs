import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { calculateDiyanetEstimate, inspectDiyanetIsha } from "@azanair/prayer-times";

const bundle = readFileSync(new URL("../site/engine.js", import.meta.url), "utf8");
const browser = runInNewContext(bundle + "\nAzanAir", {});
const summer = {
  date: "2027-06-21", diyanetProfile: "world", polar: "seasonal",
  latitude: 41, longitude: 29, countryCode: "TR", timezone: "Europe/Istanbul",
};

function inspect(changes) {
  const options = Object.freeze({ ...summer, ...changes });
  const expected = calculateDiyanetEstimate(options).isha;
  const result = inspectDiyanetIsha(options);
  assert.deepEqual(result.estimate, expected);
  assert.deepEqual(structuredClone(browser.inspectDiyanetIsha(options)), result);
  return result;
}

test("Isha uses the country rule even below 45° and the local solar day across the date line", () => {
  for (const [changes, angle, time, utc] of [
    [{}, 17, "22:38", "2027-06-21T19:38Z"],
    [{ latitude: 30.1678, longitude: -97.8225, countryCode: "us", timezone: "America/Chicago" },
      16, "22:01", "2027-06-22T03:01Z"],
    [{ date: "2027-01-01", latitude: -13.83, longitude: -171.75, countryCode: "WS", timezone: "Pacific/Apia" },
      17, "20:13", "2027-01-01T07:13Z"],
  ]) {
    const result = inspect(changes);
    assert.equal(result.angle, angle);
    assert.equal(result.status, "crossing");
    assert.ok(result.depth > angle);
    assert.deepEqual(result.solar, { time, dayOffset: 0, utcMinute: Date.parse(utc) / 60000 });
  }
});

test("Isha dates a following-day crossing separately from the same-day seasonal estimate", () => {
  const result = inspect({
    latitude: 49.124652, longitude: 8.590566, countryCode: "DE", timezone: "Europe/Berlin",
  });
  assert.equal(result.status, "crossing");
  assert.equal(result.estimate.time, "23:01");
  assert.equal(result.estimate.dayOffset, 0);
  // 00:22 CEST on June 22 is still June 21 in UTC.
  assert.deepEqual(result.solar, {
    time: "00:22", dayOffset: 1, utcMinute: Date.parse("2027-06-21T22:22Z") / 60000,
  });
});

test("Isha distinguishes a grazing threshold from a missing crossing without substituting a clock", () => {
  const point = { longitude: -4.55, countryCode: "GB", timezone: "Europe/London" };
  for (const [changes, status] of [
    [{ ...point, latitude: 50.56 }, "crossing"],
    [{ ...point, latitude: 50.56573 }, "uncertain"],
    [{ ...point, latitude: 50.57 }, "absent"],
    [{ latitude: 78.22, longitude: 15.65, countryCode: "SJ", timezone: "Arctic/Longyearbyen" }, "absent"],
  ]) {
    const result = inspect(changes);
    assert.equal(result.angle, 16);
    assert.equal(result.status, status);
    if (status === "crossing") assert.ok(result.solar);
    else assert.equal(result.solar, null);
  }
});

test("Isha rejects incompatible profiles, invalid inputs and unresolved estimates in both builds", () => {
  for (const changes of [
    { diyanetProfile: undefined }, { polar: undefined }, { polar: "unresolved" }, { polar: "nearest-latitude" },
    { date: "2027-02-29" }, { latitude: 91 }, { longitude: NaN },
    { countryCode: undefined }, { countryCode: "ZZ" }, { countryCode: "DE" },
  ]) {
    const options = { ...summer, ...changes };
    assert.throws(() => inspectDiyanetIsha(options), RangeError);
    assert.throws(() => browser.inspectDiyanetIsha(options), { name: "RangeError" });
  }
  const unresolved = {
    ...summer, date: "2027-12-22", latitude: -53.151327, longitude: -70.909708,
    countryCode: "CL", timezone: "America/Punta_Arenas",
  };
  for (const fn of [calculateDiyanetEstimate, inspectDiyanetIsha, browser.inspectDiyanetIsha])
    assert.throws(() => fn(unresolved), { name: "RangeError", message: "local_prayer_unresolved" });
});

const review = name => JSON.parse(readFileSync(new URL("../site/calendar/review/"+name+".json",import.meta.url)));
test("physical comparisons keep calendar losses, absent crossings and both disputed sites",()=>{
  const {groups,residuals}=review("twilight-inspection");
  const baseline=review("combined-transition").groups;
  for(const [code,stats] of Object.entries(groups))for(const [i,s] of stats.entries()){
    assert.equal(s.days,baseline[code].days);
    assert.equal(s.days,s.crossing+s.absent);
    assert.equal(s.unpaired,0);
    assert.equal(s.within,s.crossing);
    assert.equal(s.calendar,baseline[code].direct[i?5:0][1]);
  }
  assert.deepEqual(groups.AS.map(s=>[s.swapGain,s.swapLoss]),[[16,4532],[53,9629]]);
  assert.equal(groups.OC[1].swapLoss,48);
  const jpl=review("twilight-jpl");
  const keys=rows=>rows.map(r=>[r.id,r.date,r.key,r.angle].join("/")).sort();
  assert.deepEqual(keys(residuals),keys(jpl.rows));
  assert.equal(jpl.all.solarExact,22);
  assert.equal(jpl.all.ephemExact,22);
  assert.ok(residuals.every(r=>r.before===-2));
});

test("11620 is a separate comparison, never a catalog substitution",()=>{
  const {groups,points,linkage}=review("askeran-comparison");
  assert.equal(linkage.archiveKey,"64C6Y");
  assert.equal(linkage.districtId,11620);
  assert.equal(points.catalog.city,"Əsgəran");
  for(const p of [points.geonames,points.yandex])assert.ok(p.counts.every(c=>c[1]===365));
  for(const [region,g] of Object.entries(groups)){
    assert.deepEqual(g.original,review("combined-transition").groups[region].direct);
    assert.deepEqual(g.direct.map((c,i)=>c[1]-g.original[i][1]),[11,0,0,0,0,0]);
    assert.ok(g.loss.every(c=>c[1]===0));
  }
});
