import test from "node:test";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { createCatalogCalculator } from "../dist/index.js";
import cities from "../research/calculator-cities.json" with {type:"json"};
import report from "../site/calendar/review/catalog57.json" with {type:"json"};
import { calculator } from "./calculator-helper.mjs";

for (const [id,method,date] of [["5ZFPR","moonsighting","2027-01-01"],["NPZJS","qatar","2025-06-26"],["26TG9","tunisia","2026-03-20"],["6B3BY","tunisia","2026-03-20"],["JL2RS","tunisia","2026-03-20"],["PLL9H","jakim","2026-03-15"],["JPJKX","morocco","2026-12-01"]]) {
  test("Calculator reproduces local and coordinate schedules for "+id,async ()=>{
    const search = "?catalogId="+id+"&date="+date;
    for(const tr of [false,true]){
      const {get} = calculator(search,tr);
      const change = name=>get("settings").oninput({target:{id:name,tagName:"SELECT"}});
      assert.equal(get("method").value,method);
      assert.equal(get("error").textContent,"");
      assert.equal(get("catalogProfile").label.hidden,false);
      assert.equal(get("traceLabel").label.hidden,true);
      assert.ok(get("status").textContent.includes(tr?"yerel kural":"local rule"));
      get("rule").value="hanafi";
      change("rule");
      const code=get("source").textContent.split("\n").slice(1).join("\n");
      const events=runInNewContext(code+"\nevents",{createCatalogCalculator,console:{log(){}}});
      const calculate=createCatalogCalculator(cities);
      assert.deepEqual(events,calculate(id,{date,method,madhab:"hanafi"}));
      for(const e of Object.values(events)) assert.ok(get("times").innerHTML.includes(e.time));
      get("catalogProfile").value="standard";
      change("catalogProfile");
      assert.equal(get("traceLabel").label.hidden,false);
      assert.match(get("source").textContent,/explainPrayerEvents/);
      for(const e of Object.values(calculate(id,{date,method,madhab:"hanafi",catalogProfile:"standard"})))
        assert.ok(get("times").innerHTML.includes(e.time));
      get("catalogProfile").value="local";
      change("lat");
      assert.equal(get("city").value,"");
      assert.equal(get("catalogProfile").label.hidden,true);
      assert.match(get("source").textContent,/explainPrayerEvents/);
    }
    for(const altered of [false,true]){
      const {get}=calculator(altered?search:search.replace(date,method==="moonsighting"?"2031-03-15":"2028-03-15"));
      if(altered){
        const point=cities.find(c=>c.id===id);
        get("catalog").files=[{size:256,text:async()=>JSON.stringify([{...point,latitude:point.latitude+0.001}])}];
        await get("catalog").onchange();
        assert.match(get("importNote").textContent,/1 locations loaded/);
      }
      assert.equal(get("catalogProfile").label.hidden,true);
      assert.match(get("source").textContent,/explainPrayerEvents/);
    }
  });
}
test("Same-point catalog gains remain distinct from changes of coordinates",()=>{
  assert.deepEqual(report.jakim.events[5].standard,[0,0,24,315]);
  assert.deepEqual(report.jakim.events[5].local,[339,365,365,365]);
  assert.deepEqual(report.jakim.events[5].archive,[0,0,6,277]);
  assert.deepEqual(report.tunisia.events[4].local,[4,4,4,4]);
  assert.deepEqual(report.qatar.events[4].local,[60,90,90,90]);
  for(const {events} of Object.values(report)) for(const e of events){
    assert.deepEqual(e.lost,[0,0,0,0]);
    assert.deepEqual(e.standard.map((n,i)=>n+e.gained[i]),e.local);
  }
});
