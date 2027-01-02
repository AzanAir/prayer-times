import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

export const site = file => readFileSync(new URL("../site/" + file, import.meta.url), "utf8");

// Exercise the browser bundle, real select handlers and generated snippets offline.
export function calculator(search="", language=false) {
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
    language, location: {search}, URLSearchParams, navigation() {},
    document: {getElementById: get, createDocumentFragment: () => ({append() {}})},
    Option: class {
      constructor(textContent, value) { Object.assign(this, {textContent, value}); }
    },
  });
  const point = (date, lat, lon, zone) => {
    get("city").value = "";
    for (const [id, value] of Object.entries({date, lat, lon, zone})) get(id).value = String(value);
  };
  if (!search) point("2027-03-11", 78.2186, 15.64007, "Arctic/Longyearbyen");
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
