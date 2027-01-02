// Inspect the actual tarball, then install it into an isolated consumer.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const temp = mkdtempSync(join(tmpdir(), "azanair-consumer-"));
function npm(cwd, ...args) {
  return execFileSync(process.execPath, [process.env.npm_execpath, ...args,
    "--offline", "--ignore-scripts", "--no-audit", "--no-fund"], {cwd, encoding:"utf8"});
}
try {
  const [tar] = JSON.parse(npm(process.cwd(), "pack", "--json", "--pack-destination", temp));
  assert.equal(tar.name, pkg.name);
  assert.equal(tar.version, pkg.version);
  const files = tar.files.map(f => f.path);
  const allowed = new Set(["README.md","LICENSE","package.json",...pkg.files]);
  for (const file of files) {
    assert.ok(allowed.has(file.split("/")[0]), file);
    assert.doesNotMatch(file, /(?:^|\/)(?:node_modules|\.env|test|research|site)(?:\/|$)|\.(?:map|pem|tgz)$/);
  }
  for (const entry of allowed)
    assert.ok(files.some(f => f === entry || f.startsWith(entry + "/")), entry);
  writeFileSync(join(temp,"package.json"), JSON.stringify({private:true,type:"module"}));
  npm(temp,"install",join(temp,tar.filename));
  for (const file of files.filter(path => path.startsWith("dist/") && path.endsWith(".d.ts")))
    assert.ok(!readFileSync(join(temp,"node_modules",pkg.name,file), "utf8").includes("seasonal-horizon"), file);
  writeFileSync(join(temp,"check.mjs"), `import assert from "node:assert/strict";
import { calculateJakimHistoricalZone, calculateDawatDhuhrTrial, calculateDohaTimetableTrial, calculateAmmanTimetableTrial, calculatePrayerEvents, calculateDiyanetEstimate, calculateKingstonTimetableTrial, estimateKingstonPrintedFajr, calculateJakimCatalogTrial, fitMoroccoHorizon, calculateMoroccoTimetableTrial, calculateMoroccoCatalogTrial, calculateLondonTimetableTrial, calculateMunichTimetableTrial, calculateMoscowTimetableTrial, calculateTunisiaTimetableTrial, calculateDiyanetWeekTrial, methods } from "@azanair/prayer-times";
assert.equal(calculatePrayerEvents({method:"moonsighting",moonsightingProfile:"red-hanafi-local-asr",madhab:"hanafi",date:"2027-02-19",latitude:78.2186,longitude:15.64007,timezone:"Arctic/Longyearbyen"}).asr.time,"12:21");
assert.equal(calculateDawatDhuhrTrial({date:"2028-01-01",site:"karachi"}).time,"12:36");
assert.equal(calculateAmmanTimetableTrial({date:"2026-01-03",madhab:"hanafi"}).asr.time,"16:07");
assert.equal(calculateMoscowTimetableTrial({date:"2022-12-31",mode:"retain-close"}).fajr.time,"06:54");
assert.equal(calculateMoscowTimetableTrial({date:"2024-11-30"}).fajr.time,"06:17");
assert.equal(calculateDohaTimetableTrial({date:"2025-06-26"}).dhuhr.time,"11:38");
assert.equal(methods.length,21);
assert.equal(calculatePrayerEvents({method:"moonsighting",moonsightingProfile:"red-hanafi",madhab:"hanafi",date:"2026-06-21",latitude:69.683661,longitude:18.975338,timezone:"Europe/Oslo"}).asr.time,"19:30");
assert.equal(calculateMunichTimetableTrial({date:"2028-02-29",madhab:"hanafi"}).fajr.time,"05:13");
assert.equal(calculateMoscowTimetableTrial({date:"2023-07-28",mode:"retain-close"}).fajr.time,"02:26");
assert.equal(calculateMoscowTimetableTrial({date:"2024-08-01",mode:"retain-close"}).isha.time,"22:36");
assert.equal(calculateMoscowTimetableTrial({date:"2027-01-01",mode:"retain-close"}).fajr.time,"06:39");
assert.equal(calculateMoscowTimetableTrial({date:"2024-09-01"}).isha.time,"21:17");
assert.equal(calculateMoscowTimetableTrial({date:"2024-10-01",mode:"retain-close"}).fajr.time,"04:28");
assert.equal(calculateMoscowTimetableTrial({date:"2024-12-01"}).fajr.time,"06:18");
assert.equal(calculateMoscowTimetableTrial({date:"2023-01-01"}).fajr.time,"06:39");
for(const date of ["2020-01-01","2020-02-29","2021-12-31","2022-01-01","2022-04-24","2022-05-31","2023-02-01","2023-04-21","2023-04-22","2023-04-30","2024-03-10","2023-05-31","2024-04-30","2024-05-31"])
  assert.doesNotThrow(()=>calculateMoscowTimetableTrial({date,mode:"retain-close"}));
for(const date of ["2019-12-31","2027-02-01"])
  assert.throws(()=>calculateMoscowTimetableTrial({date,mode:"retain-close"}),RangeError);
assert.equal(typeof calculateDiyanetWeekTrial,"function");
assert.equal(calculateTunisiaTimetableTrial({date:"2026-06-21",site:"gafsa"}).fajr.time,"03:23");
assert.equal(calculateJakimHistoricalZone({date:"2020-04-24",zone:"KTN02"}).fajr.time,"05:54");
assert.equal(calculateJakimHistoricalZone({date:"2019-12-01",zone:"KTN02"}).fajr.time,"05:49");
assert.equal(calculateLondonTimetableTrial({date:"2024-02-29"}).fajr.time,"05:07");
assert.equal(calculateLondonTimetableTrial({date:"2027-01-01"}).dhuhr.time,"12:09");
const qa = calculatePrayerEvents({date:"2026-02-25",latitude:25.251557,longitude:51.564826,timezone:"Asia/Qatar",method:"qatar",regionalProfile:"doha-evening"});
assert.deepEqual([qa.maghrib.time,qa.isha.time],["17:36","19:06"]);
assert.deepEqual(estimateKingstonPrintedFajr({date:"2026-07-27"}),{solarFajr:"04:08",printedEstimate:"04:10",delayMinutes:2});
assert.ok(calculateMoroccoCatalogTrial({date:"2026-10-08",location:{id:"9QC9C",countryCode:"MA",latitude:33.590627,longitude:-7.603352,timezone:"Africa/Casablanca"}}).sunrise);
assert.equal(calculateMoroccoCatalogTrial({date:"2027-01-01",model:"calibrated-sunrise",location:{id:"SLED5",countryCode:"MA",latitude:35.57845,longitude:-5.36837,timezone:"Africa/Casablanca"}}).sunrise.time,"07:25");
assert.equal(typeof fitMoroccoHorizon,"function");
assert.equal(typeof calculateMoroccoTimetableTrial,"function");
assert.equal(calculateJakimCatalogTrial({date:"2026-01-01",location:{id:"5U7J7",countryCode:"MY",latitude:3.160318,longitude:101.691466,timezone:"Asia/Kuala_Lumpur"}}).zone,"WLY01");
assert.equal(calculateKingstonTimetableTrial({date:"2026-09-18"}).fajr.time,"05:28");
assert.equal(calculateKingstonTimetableTrial({date:"2026-09-18",guard:"dual"}).fajr.time,"05:29");
const events = calculatePrayerEvents({date:"2027-03-15",latitude:51.5,longitude:-0.12,timezone:"Europe/London",method:"mwl"});
assert.ok(events.fajr.utcMinute < events.sunrise.utcMinute);
const polar = { date:"2027-06-21", latitude:78.2186, longitude:15.64007,
  timezone:"Arctic/Longyearbyen", countryCode:"SJ", diyanetProfile:"world" };
assert.throws(() => calculateDiyanetEstimate(polar), /local_prayer_unresolved/);
assert.throws(() => calculateDiyanetEstimate({...polar, polar:"seasonal-horizon"}), /polar policy/);
{
  const times = calculateDiyanetEstimate({...polar, polar:"seasonal"});
  assert.equal(times.maghrib.utcMinute - times.sunrise.utcMinute, 1140);
  assert.equal(times.fajr.estimated, true);
}
`);
  for (const guide of ["rules.md", "rules.tr.md"]) {
    const rules = readFileSync(join(temp,"node_modules",pkg.name,"docs",guide),"utf8");
    assert.ok(rules.includes('<a id="polar"></a>') && !rules.includes("seasonal-horizon"), guide);
  }
  for (const file of files.filter(path => path.endsWith(".md"))) {
    const path = join(temp,"node_modules",pkg.name,file);
    for (const [,link] of readFileSync(path,"utf8").matchAll(/\]\(([^)#]+)[^)]*\)/g)) {
      if (!link.includes("://")) assert.ok(existsSync(resolve(dirname(path),link)),file+" → "+link);
    }
  }
  execFileSync(process.execPath, ["check.mjs"], {cwd:temp, stdio:"inherit"});
  console.log(tar.name, tar.version, files.length, "files", tar.integrity);
} finally {
  rmSync(temp,{recursive:true,force:true});
}
