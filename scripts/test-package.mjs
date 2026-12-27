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
import { calculatePrayerEvents, calculateDiyanetEstimate, methods } from "@azanair/prayer-times";
assert.equal(methods.length,21);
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
