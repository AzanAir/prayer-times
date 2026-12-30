import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const site = file => readFileSync(new URL("../site/" + file, import.meta.url), "utf8");

// Exercise the browser bundle, real select handlers and generated snippets offline.
function calculator() {
  const elements = new Map();
  function get(id) {
    if (!elements.has(id)) elements.set(id, {
      id, value: "", label: {},
      get valueAsNumber() { return Number(this.value); },
      closest() { return this.label; },
      querySelector() { return null; },
      replaceChildren(...options) {
        this.options = options;
        this.value = options[0]?.value ?? "";
      },
      checkValidity() { return true; },
      addEventListener() {},
    });
    return elements.get(id);
  }
  runInNewContext(site("engine.js") + "\n" + site("calculator.js"), {
    language: false, location: {search: ""}, URLSearchParams, navigation() {},
    document: {getElementById: get, createDocumentFragment: () => ({append() {}})},
    cities: [{id:"ABCDE", city:"Longyearbyen", latitude:78.2186, longitude:15.64007,
      timezone:"Arctic/Longyearbyen", countryCode:"NO"}],
    Option: class {
      constructor(textContent, value) { Object.assign(this, {textContent, value}); }
    },
  });
  const point = (date, lat, lon, zone) => {
    get("city").value = "";
    for (const [id, value] of Object.entries({date, lat, lon, zone})) get(id).value = String(value);
  };
  point("2027-03-11", 78.2186, 15.64007, "Arctic/Longyearbyen");
  function select(value) {
    assert.ok(get("method").options.some(option => option.value === value));
    get("method").value = value;
    get("settings").oninput({target: {id:"method", tagName:"SELECT"}});
    assert.equal(get("error").textContent, "");
    assert.equal(get("answer").hidden, false);
    return JSON.parse(get("source").textContent.match(/explainPrayerEvents\((\{[^)]*\})\);/)[1]);
  }
  return {get, select, point};
}

test("Moon profiles preserve user choices and bilingual labels across method switches", () => {
  const {get, select} = calculator();
  get("limit").value = "half";
  get("rule").value = "hanafi";
  get("polar").value = "nearest-day";
  for (const suffix of ["", "general-standard", "0", "1", "2", "2-previous-night", "2-local-asr"]) {
    const id = suffix ? "moonsighting-" + suffix : "moonsighting";
    const options = select(id);
    assert.equal(options.method, "moonsighting");
    assert.equal(options.moonsightingProfile, !suffix ? undefined :
      suffix === "general-standard" ? suffix : "method-" + suffix);
    assert.equal(options.madhab, ["", "0", "1"].includes(suffix) ? "hanafi" : "standard");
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
