import {readFileSync} from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
const {sites,events}=JSON.parse(readFileSync(new URL("../site/calendar/review/indexed-clocks.json",import.meta.url)));
test("cross-year excerpts are paired once per date and not extrapolated to missing sites",()=>{
  assert.equal(sites.length,17);
  assert.equal(new Set(sites.map(r=>r.num)).size,17);
  assert.equal(sites.filter(r=>r.groups.length).length,14);
  assert.equal(sites.reduce((n,r)=>n+r.crosscheck.observed,0),961);
  assert.equal(sites.reduce((n,r)=>n+r.crosscheck.identical,0),862);
  assert.equal(sites.flatMap(s=>s.groups).reduce((n,g)=>n+g.old.days,0),291);
  for(const s of sites){
    assert.ok(s.links.every(url=>url.startsWith("https://namazvakitleri.diyanet.gov.tr/")&&url.includes("/"+s.num+"/")));
    const dates=s.groups.flatMap(g=>g.dates);
    assert.equal(dates.length,new Set(dates).size);
    for(const g of s.groups)for(const d of [g.old,g.current]){
      assert.equal(d.days,g.dates.length);
      assert.equal(Object.values(d.noon).reduce((n,v)=>n+v,0),d.days);
      assert.equal(d.within.length,3);
      for(const row of d.within)assert.equal(row.length,events.length);
      for(let j=0;j<6;j++)assert.ok(d.within[0][j]<=d.within[1][j]&&d.within[1][j]<=d.within[2][j]&&d.within[2][j]<=d.days);
    }
  }
});
test("Jargalant retains both source versions and all six clocks",()=>{
  const changed=sites.filter(r=>r.crosscheck.revision);
  assert.deepEqual(changed.map(r=>r.num),[15507]);
  const {revision,conflicts}=changed[0].crosscheck;
  assert.equal(new Set(conflicts).size,99);
  assert.deepEqual(revision.deltas,[60]);
  assert.deepEqual(revision.original.within[2],Array(6).fill(0));
  assert.deepEqual(revision.observed.within[0],Array(6).fill(99));
  assert.equal(revision.observed.noon.local,99);
  assert.equal(revision.original.noon.behind,99);
});
test("Australian matched dates distinguish Sydney seasons without changing civil clocks",()=>{
  const groups=sites.filter(r=>r.country==="AU").flatMap(r=>r.groups);
  assert.equal(groups.reduce((sum,g)=>sum+g.old.allLocal,0),171);
  assert.equal(groups.reduce((sum,g)=>sum+g.current.allAhead,0),127);
  for(const g of groups){
    assert.deepEqual(g.old.within[0],Array(6).fill(g.old.days));
    assert.equal(g.season?g.current.noon.ahead:g.current.noon.local,g.current.days);
    assert.equal(g.season?g.current.allAhead:g.current.allLocal,g.current.days);
  }
});
