import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { calculateDiyanetEstimate as estimate, calculatePrayerEvents, calculateOvernightEvents } from "@azanair/prayer-times";

const apia = {
  date: "2027-01-01", countryCode: "WS", timezone: "Pacific/Apia",
  latitude: -13.83333, longitude: -171.76666, diyanetProfile: "world",
};

test("world requires an explicit matching catalog country and IANA zone", () => {
  assert.throws(() => estimate({ ...apia, diyanetProfile: undefined }), /unsupported_profile/);
  assert.throws(() => estimate({ ...apia, countryCode: "ZZ" }), /Unknown Diyanet country/);
  assert.throws(() => estimate({ ...apia, countryCode: "AU" }), /zone mismatch/);
  assert.throws(() => estimate({ ...apia, timezone: "UTC" }), /zone mismatch/);
  assert.throws(() => estimate({ ...apia, timezone: () => 780 }), /unsupported_profile/);
  assert.throws(() => calculatePrayerEvents({ ...apia, method: "mwl" }), /Invalid Diyanet/);
  assert.throws(() => calculatePrayerEvents({
    ...apia, countryCode: undefined, method: "diyanet-experimental",
  }), /Missing Diyanet country/);
  assert.throws(() => estimate({ ...apia, countryCode: "TR", timezone: "Europe/Istanbul" }), /unsupported_profile/);
  assert.deepEqual(estimate({ ...apia, countryCode: "ws" }), estimate(apia));
});

test("Samoa's solar noon belongs to the preceding UTC date, including at the year boundary", () => {
  const events = estimate(apia);
  assert.equal(new Date(events.dhuhr.utcMinute * 60000).toISOString(), "2026-12-31T23:35:00.000Z");
  assert.equal(events.dhuhr.time, "12:35");
  assert.equal(events.dhuhr.dayOffset, 0);
  assert.throws(() => estimate({ ...apia, date: "2011-12-30" }), /outside_day/);
  const before = estimate({ ...apia, date: "2011-12-29" });
  const after = estimate({ ...apia, date: "2011-12-31" });
  assert.ok(after.fajr.utcMinute > before.isha.utcMinute);
  assert.ok(Math.abs(after.dhuhr.utcMinute - before.dhuhr.utcMinute - 1440) <= 1);
});

test("world preserves failures at missing polar horizons and absent southern twilight", () => {
  for (const [countryCode, timezone, latitude, longitude, date] of [
    ["SJ", "Arctic/Longyearbyen", 78.2186, 15.64007, "2027-06-21"],
    ["AR", "America/Argentina/Ushuaia", -54.8, -68.3, "2027-12-22"],
  ]) {
    assert.throws(() => estimate({ ...apia, countryCode, timezone, latitude, longitude, date }), /unresolved/);
  }
});

test("offline browser and package agree across hemispheres on leap day and both solstices", () => {
  const bundle = readFileSync(new URL("../site/engine.js", import.meta.url), "utf8");
  const browser = runInNewContext(bundle + "\nAzanAir", {});
  for (const [countryCode, timezone, latitude, longitude] of [
    ["IN", "Asia/Kolkata", 26.75751, 94.20306],
    ["ZA", "Africa/Johannesburg", -33.92584, 18.42322],
    ["BR", "America/Sao_Paulo", -19.766951, -43.842904],
    ["AU", "Australia/Perth", -32.054049, 115.752924],
    ["WS", "Pacific/Apia", -13.83333, -171.76666],
    ["TR", "Europe/Istanbul", 41.007107, 28.972182],
  ]) {
    for (const date of ["2028-02-29", "2028-06-21", "2028-12-21"]) {
      const input = { ...apia, countryCode, timezone, latitude, longitude, date };
      const events = estimate(input);
      assert.deepEqual(structuredClone(browser.calculateDiyanetEstimate(input)), events);
      assert.ok(Object.values(events).every(event => event.estimated));
    }
  }
});

// Additional places for territories with only one catalog point. GeoNames
// cities500, CC BY 4.0, https://www.geonames.org/ (IDs beside the rows).
test("world estimates at additional settlements outside the catalog in 2027", () => {
  const cases = [
    ["AD", "Europe/Andorra", 42.54277, 1.73361, 365], // Pas de la Casa 3039604
    ["AI", "America/Anguilla", 18.17648, -63.09375, 365], // Blowing Point Village 3573496
    ["AW", "America/Aruba", 12.43624, -69.90713, 365], // San Nicolas 3577089
    ["AX", "Europe/Mariehamn", 60.41165, 21.04534, 365], // Brändö 660521
    ["BT", "Asia/Thimphu", 27.03795, 91.40305, 365], // Pemagatshel 1337379
    ["CW", "America/Curacao", 12.27177, -69.06533, 365], // Bandabou 13308488
    ["DM", "America/Dominica", 15.58288, -61.45592, 365], // Portsmouth 3575654
    ["FM", "Pacific/Pohnpei", 5.78849, 157.15954, 365], // Ngatik 7627088
    ["GD", "America/Grenada", 12.48292, -61.45597, 365], // Hillsborough 3580215
    ["GI", "Europe/Gibraltar", 36.11397, -5.34657, 365], // South District 13527007
    ["GL", "America/Nuuk", 72.78358, -56.14933, 95], // Upernavik 3418910
    ["GU", "Pacific/Guam", 13.53605, 144.88855, 365], // Yigo Village 4038794
    ["IS", "Atlantic/Reykjavik", 65.68353, -18.0878, 365], // Akureyri 2633274
    ["KM", "Indian/Comoro", -12.16672, 44.39944, 365], // Moutsamoudou 921753
    ["KP", "Asia/Pyongyang", 41.79556, 129.77583, 365], // Chongjin 2044757
    ["LC", "America/St_Lucia", 13.71667, -60.95, 365], // Vieux Fort 3576414
    ["LS", "Africa/Maseru", -30.11537, 28.68936, 365], // Qacha’s Nek 932218
    ["MO", "Asia/Macau", 22.20056, 113.54611, 365], // Macau 1821274
    ["MQ", "America/Martinique", 14.78352, -60.99227, 365], // Sainte-Marie 3569926
    ["MS", "America/Montserrat", 16.79183, -62.21058, 365], // Brades 7266440
    ["MV", "Indian/Maldives", -0.6, 73.08333, 365], // Hithadhoo 1282256
    ["PW", "Pacific/Palau", 7.04192, 134.25561, 365], // Kloulklubed 7671223
    ["RE", "Indian/Reunion", -21.3393, 55.47811, 365], // Saint-Pierre 935214
    ["SC", "Indian/Mahe", -4.31997, 55.75338, 365], // Baie Sainte Anne 6691843
    ["SG", "Asia/Singapore", 1.43801, 103.78877, 365], // Woodlands 1882316
    ["SZ", "Africa/Mbabane", -27.221, 31.58685, 365], // Hluti 935076
    ["TL", "Asia/Dili", -8.52167, 126.99833, 365], // Lospalos 1937274
    ["TO", "Pacific/Tongatapu", -18.65144, -173.98354, 365], // Neiafu 4032420
    ["VU", "Pacific/Efate", -15.51989, 167.16235, 365], // Luganville 2136150
    ["WS", "Pacific/Apia", -13.51963, -172.63784, 365], // Asau 7106456
    ["YT", "Indian/Mayotte", -12.95361, 45.10333, 365], // Kani-Kéli 1090476
  ];
  for (const [countryCode, timezone, latitude, longitude, expected] of cases) {
    let resolved = 0;
    for (let day = 1; day <= 365; day++) {
      const date = new Date(Date.UTC(2027, 0, day)).toISOString().slice(0, 10);
      try {
        estimate({ date, countryCode, timezone, latitude, longitude, diyanetProfile: "world" });
        resolved++;
      } catch (error) {
        assert.equal(error.message, "local_prayer_unresolved", countryCode + " " + date);
      }
    }
    assert.equal(resolved, expected, countryCode);
  }
});

test("explicit world fallback marks only substituted days and preserves overnight order", () => {
  for (const [countryCode, timezone, latitude, longitude] of [
    ["SJ", "Arctic/Longyearbyen", 78.2186, 15.64007],
    ["AR", "America/Argentina/Ushuaia", -54.8, -68.3],
  ]) {
    let count = 0, previous = -Infinity;
    for (let day = 1; day <= 365; day++) {
      const date = new Date(Date.UTC(2027, 0, day)).toISOString().slice(0, 10);
      const opts = { ...apia, date, countryCode, timezone, latitude, longitude };
      const events = estimate({ ...opts, polar: "nearest-latitude" });
      assert.ok(events.fajr.utcMinute > previous);
      previous = events.isha.utcMinute;
      const proxy = events.fajr.proxyLatitude;
      if (proxy === undefined) {
        assert.deepEqual(events, estimate(opts));
        continue;
      }
      assert.throws(() => estimate(opts), /local_prayer_unresolved/);
      assert.throws(() => estimate({ ...opts, polar: "unresolved" }), /local_prayer_unresolved/);
      assert.equal(Math.sign(proxy), Math.sign(latitude));
      assert.ok(Math.abs(proxy) < Math.abs(latitude));
      for (const event of Object.values(events)) {
        assert.equal(event.proxyLatitude, proxy);
        assert.equal(event.estimated, true);
      }
      count++;
    }
    assert.ok(count > 0 && count < 365);
  }
  assert.throws(() => estimate({ ...apia, polar: "nearest-day" }), /polar policy/);
  assert.throws(() => estimate({ ...apia, latitude: NaN, polar: "nearest-latitude" }), /coordinates/);
  assert.throws(() => estimate({ ...apia, countryCode: "US", polar: "nearest-latitude" }), /zone mismatch/);
});

const svalbard = {
  countryCode: "SJ", timezone: "Arctic/Longyearbyen", latitude: 78.2186,
  longitude: 15.64007, diyanetProfile: "world", polar: "seasonal",
};

test("seasonal polar estimates keep local noon, shadow Asr and ordered winter events", () => {
  const keys = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  const browser = runInNewContext(readFileSync(new URL("../site/engine.js", import.meta.url), "utf8") + "\nAzanAir", {});
  for (const [date, expected] of [
    ["2027-01-01", ["07:33", "09:36", "12:06", "12:07", "14:36", "15:41"]],
    ["2027-03-05", ["04:50", "07:49", "12:14", "13:20", "16:29", "19:09"]],
    ["2027-06-21", ["02:37", "03:34", "13:04", "19:12", "22:34", "23:25"]],
    ["2027-10-30", ["05:08", "10:16", "12:46", "12:47", "15:16", "19:33"]],
  ]) {
    const input = { ...svalbard, date };
    const events = estimate(input);
    assert.deepEqual(keys.map(k => events[k].time), expected);
    assert.deepEqual(structuredClone(browser.calculateDiyanetEstimate(input)), events);
    assert.ok(keys.every(k => events[k].estimated && events[k].proxyLatitude === undefined));
  }
});

test("seasonal policy is isolated from other profiles and cache entries", () => {
  const input = { ...svalbard, date: "2027-06-21" };
  const expected = estimate(input);
  for (const polar of [undefined, "unresolved", "nearest-latitude"]) {
    if (polar === "nearest-latitude") assert.ok(estimate({ ...input, polar }).fajr.proxyLatitude < input.latitude);
    else assert.throws(() => estimate({ ...input, polar }), /unresolved/);
    assert.deepEqual(estimate(input), expected);
  }
  assert.throws(() => estimate({ ...input, diyanetProfile: undefined }), /polar policy/);
  assert.throws(() => calculatePrayerEvents({ ...input, diyanetProfile: undefined, method: "mwl" }), /polar policy/);
  assert.deepEqual(estimate({ ...apia, polar: "seasonal" }), estimate(apia));
});

test("seasonal estimates remain ordered across adjacent nights and the leap day", () => {
  let previous = -Infinity;
  for (let ms = Date.UTC(2026, 0, 1); ms < Date.UTC(2029, 0, 1); ms += 86400000) {
    const date = new Date(ms).toISOString().slice(0, 10);
    const events = estimate({ ...svalbard, date });
    assert.ok(events.fajr.utcMinute > previous, date);
    previous = events.isha.utcMinute;
  }
});

test("removed polar policy fails explicitly in the package and browser", () => {
  const browser = runInNewContext(readFileSync(new URL("../site/engine.js", import.meta.url), "utf8") + "\nAzanAir", {});
  const input = { ...svalbard, date:"2027-10-30", polar:"seasonal-horizon" };
  for (const calculate of [estimate, browser.calculateDiyanetEstimate]) {
    assert.throws(() => calculate(input), /polar policy/);
    assert.throws(() => calculate({ ...input, diyanetProfile:undefined }), /polar policy/);
    assert.throws(() => calculate({ ...apia, polar:input.polar }), /polar policy/);
  }
  assert.throws(() => calculatePrayerEvents({ ...input, method:"diyanet-experimental" }), /polar policy/);
  assert.throws(() => calculateOvernightEvents({ ...input, method:"mwl", diyanetProfile:undefined }), /polar policy/);
});

test("seasonal preserves summer and autumn estimates at the two reviewed northern points", () => {
  for (const [location, days] of [
    [{ latitude:68.437705, longitude:17.424586, countryCode:"NO", timezone:"Europe/Oslo" },
      [["2027-07-26","02:28"],["2027-10-05","03:59"]]],
    [{ latitude:77.90029, longitude:16.72006, countryCode:"SJ", timezone:"Arctic/Longyearbyen" },
      [["2027-10-28","05:21"],["2027-10-29","05:00"],["2027-10-30","05:06"]]],
  ]) {
    for (const [date, expected] of days) {
      const events = estimate({ ...location, date, diyanetProfile:"world", polar:"seasonal" });
      assert.equal(events.fajr.time, expected, date);
      assert.equal(events.fajr.dayOffset, 0);
    }
  }
});

test("date-line world profile preserves local dates across nine years and recovers evening crossings",async()=>{
 const {createHash}=await import("node:crypto");
 const review=JSON.parse(readFileSync(new URL("../site/calendar/review/date-line.json",import.meta.url)));
 const web=runInNewContext(readFileSync(new URL("../site/engine.js",import.meta.url),"utf8")+"\nAzanAir");
 const sites={
  "3FG7R":{latitude:-21.138512,longitude:-175.220564,countryCode:"TO",timezone:"Pacific/Tongatapu"},
  "7VBM8":apia
 };
 assert.deepEqual(review.affected,{"7VBM8":365,"3FG7R":365});
 assert.deepEqual(review.physical.map(r=>r.gain[1]),[0,0,0,0,38,86]);
 assert.equal(review.years.length,18);
 assert.ok(review.physical.every(r=>r.after[1]===6577&&!r.loss[1]));
 assert.ok(review.oceania.every(r=>r.after[1]===10220&&!r.loss[1]));
 assert.deepEqual(review.oceania.map(r=>r.after[0]),[9612,9600,9644,9628,9620,9591]);
 for(const {id,year,days,digest} of review.years){
  const hash=createHash("sha256");
  let n=0;
  for(let t=Date.UTC(year,0,1);t<Date.UTC(year+1,0,1);t+=86400000){
   const date=new Date(t).toISOString().slice(0,10);
   const p={...sites[id],date,diyanetProfile:"world",polar:"seasonal"};
   if(id==="7VBM8"&&date==="2011-12-30"){
    assert.throws(()=>estimate(p),/outside_day/);
    assert.throws(()=>web.calculateDiyanetEstimate(p),/outside_day/);
    continue;
   }
   const v=estimate(p);
   assert.equal(JSON.stringify(web.calculateDiyanetEstimate(p)),JSON.stringify(v));
   assert.ok(Object.values(v).every(e=>e.dayOffset===0));
   hash.update([date,...review.keys.map(k=>v[k].utcMinute)].join(",")+"\n");
   n++;
  }
  assert.equal(n,days);
  assert.equal(hash.digest("hex"),digest,id+" "+year);
 }
});
