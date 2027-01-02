import test from "node:test";
import assert from "node:assert/strict";
import { calculator, site } from "./calculator-helper.mjs";

test("Moon profiles preserve user choices and bilingual labels across method switches", () => {
  const {get, select} = calculator();
  get("limit").value = "half";
  get("rule").value = "hanafi";
  get("polar").value = "nearest-day";
  for (const suffix of ["", "general-standard", "white-standard", "red-hanafi","red-hanafi-local-asr", "0", "1", "2", "2-previous-night", "2-local-asr"]) {
    const id = suffix ? "moonsighting-" + suffix : "moonsighting";
    const options = select(id);
    assert.equal(options.method, "moonsighting");
    assert.equal(options.moonsightingProfile, !suffix ? undefined :
      ["general-standard","white-standard","red-hanafi","red-hanafi-local-asr"].includes(suffix) ? suffix : "method-" + suffix);
    assert.equal(options.madhab, ["", "0", "1", "red-hanafi","red-hanafi-local-asr"].includes(suffix) ? "hanafi" : "standard");
    assert.ok(!("highLatitude" in options));
    assert.equal(get("limit").label.hidden, true);
    assert.equal(get("rule").label.hidden, Boolean(suffix));
    assert.equal(get("polar").label.hidden, false);
    assert.equal(options.polar, "nearest-day");
    assert.match(get("warning").textContent, /one seventh/);
    if (suffix) {
      assert.match(get("status").textContent, /\+5\/\+3 \(preview\)/);
      assert.ok(site("libraries.js").includes('"' + options.moonsightingProfile + '"'));
    }
    get("lang").onclick();
    assert.equal(get("method").value, id);
    assert.match(get("warning").textContent, /yedide birini/);
    if (suffix) assert.match(get("status").textContent, /önizleme/);
    get("lang").onclick();
  }
  const restored = select("mwl");
  assert.equal(restored.madhab, "hanafi");
  assert.equal(restored.highLatitude, "half");
  assert.equal(get("limit").label.hidden, false);
  assert.equal(get("rule").label.hidden, false);
});

test("Moon trials opt in separately for local Asr and previous-night Fajr", () => {
  const {get, select, point} = calculator();
  function clocks(suffix = "") {
    select("moonsighting-2" + suffix);
    return get("times").innerHTML.match(/\d\d:\d\d/g);
  }
  const base = clocks();
  assert.equal(base[4], "13:44");
  assert.deepEqual(clocks("-local-asr"), base.with(4, "13:43"));
  point("2025-05-30", 67.212628, 23.363697, "Europe/Stockholm");
  const prior = clocks();
  const trial = clocks("-previous-night");
  assert.notEqual(trial[1], prior[1]);
  assert.deepEqual(trial.slice(2), prior.slice(2));
  assert.deepEqual(clocks(), prior);
});
