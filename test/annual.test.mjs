import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

test("annual comparison reconciles all four views in both languages", () => {
  const main = { querySelector: () => ({textContent: "Diyanet"}) };
  const controls = {lang:{}, annualMode:{}, annualTable:{}, rawAnnualTable:{}, studyMode:{}};
  const context = {
    navigation() {}, language: false, section: "diyanet", root: "../",
    document: {body:{dataset:{}}, querySelector:()=>main, getElementById:id=>controls[id]}
  };
  const source = ["annual","world","rules","pages"].map(name =>
    readFileSync(new URL("../site/"+name+".js",import.meta.url),"utf8")).join("\n");
  const data = runInNewContext(source+"\nannual",context);
  assert.match(main.innerHTML,/id="rule-transition"/);
  assert.match(main.innerHTML,/Diyanet proceedings/);
  assert.equal(Object.keys(data.cities).length,78);
  assert.equal(Object.keys(data.slots).length,6);
  for (const [mode,group] of Object.entries(data)) {
    const totals = [0,0,0,0,0];
    for (const [n,e,w,s,m] of Object.values(group)) {
      assert.ok(e<=w && w<=n && s>=w-e+2*(n-w));
      if (mode==="cities") assert.equal(n,2190);
      [n,e,w,s,m].forEach((value,i)=>totals[i]=i===4?Math.max(value,totals[i]):value+totals[i]);
    }
    assert.deepEqual(totals,[170820,161239,170820,9581,1]);
    controls.annualMode.value=mode;
    controls.annualMode.onchange();
    assert.match(controls.annualTable.innerHTML,/94\.39%<sup>/);
    assert.match(controls.rawAnnualTable.innerHTML,/93\.95%/);
    assert.doesNotMatch(controls.rawAnnualTable.innerHTML,/<sup>/);
  }
  for (const label of ["US and Canada", "ABD ve Kanada"]) {
    controls.annualMode.value="regions";
    controls.annualMode.onchange();
    const html = controls.annualTable.innerHTML;
    assert.ok(html.includes(label));
    const region = html.split("<tr>").find(row=>row.includes(label));
    assert.ok(region.includes(label==="US and Canada" ? "93.78%<sup>" : "%93,78<sup>"));
    assert.ok(region.includes(label==="US and Canada" ? "100%<sup>" : "%100<sup>"));
    assert.ok(region.includes('href="#winnipeg"'));
    assert.match(controls.rawAnnualTable.innerHTML,/98[.,]49/);
    assert.ok(html.includes("1<sup>1</sup>"));
    assert.match(main.innerHTML,/id="winnipeg"/);
    assert.ok(main.innerHTML.includes("https://www.gov.mb.ca/timechange/index.html"));
    if (label==="US and Canada") controls.lang.onclick();
  }
  assert.match(main.innerHTML,/%99,55/);
  assert.match(main.innerHTML,/İmsak/);
  assert.match(main.innerHTML,/İGMG açıklaması/);
  assert.match(main.innerHTML,/22,18°/);
});
