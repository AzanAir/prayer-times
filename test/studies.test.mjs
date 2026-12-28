import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { methods, calculatePrayerEvents } from "../dist/index.js";
import { experiment } from "../research/studies.mjs";

const read=path=>readFileSync(new URL("../site/"+path,import.meta.url),"utf8");
for(const slug of [...methods,"diyanet"]){
  test("bilingual study, citations and daily experiment · "+slug,()=>{
    const page=slug==="diyanet"?"diyanet/index.html":"methods/"+slug+".html";
    const text=read(page);
    const data=JSON.parse(read("studies/"+slug+".json"));
    assert.ok(data.sources.length>=2);
    assert.ok(data.sources.some(s=>s.kind==="institution"),slug);
    const urls=new Set();
    for(const entry of data.sources){
      assert.ok(entry.by.trim() && entry.title.trim());
      assert.ok(["paper","institution","technical"].includes(entry.kind));
      assert.match(entry.year,/^(?:\d{4})?$/);
      assert.equal(new URL(entry.url).protocol,"https:");
      assert.ok(!urls.has(entry.url));
      urls.add(entry.url);
    }
    const articles=[...text.matchAll(/<article lang="(en|tr)" class="study-paper"[^>]*>([\s\S]*?)<\/article>/g)];
    assert.deepEqual(articles.map(a=>a[1]),["en","tr"]);
    for(const [,lang,article] of articles){
      assert.doesNotMatch(article,/undefined|NaN|−?-[0-9.]+° [NSEW]/);
      if(slug==="kemenag")assert.ok(article.includes("6.182283° S"));
      assert.equal(article.match(/<h3>/g).length,7);
      assert.ok(article.includes('href="../studies/'+slug+'.csv"'));
      assert.ok(data[lang].length>70);
      for(const entry of data.sources)assert.ok(entry[lang].length>40);
      const count=data.sources.length;
      for(const field of ["authority","rationale","scope"]){
        const note=data.origin[field];
        assert.ok(note[lang].length>40 && note.refs.length);
        for(const ref of note.refs)assert.ok(Number.isInteger(ref) && ref>=1 && ref<=count);
      }
      const urls=[...article.matchAll(/<li id="[^"]+-ref-\d+">.*?<a href="([^"]+)"/g)].map(m=>m[1].replaceAll("&amp;","&"));
      assert.equal(urls.length,count);
      assert.deepEqual(urls.slice(-data.sources.length),data.sources.map(s=>s.url));
      assert.equal(new Set(urls).size,count);
      for(let i=1;i<=count;i++){
        const id=lang+"-ref-"+i;
        assert.ok(article.includes('href="#'+id+'"'));
        assert.equal(article.split('id="'+id+'"').length,2);
      }
    }
    const lines=read("studies/"+slug+".csv").trim().split("\n");
    assert.equal(lines.length,731);
    assert.equal(new Set(lines.slice(1).map(l=>l.split(",").slice(0,2).join(","))).size,730);
    const rows=[];
    const stats=experiment(slug,rows);
    assert.deepEqual(lines.slice(1),rows);
    for(const r of stats){
      assert.ok(r.am[0]>0 && r.pm[0]>0);
      const span=([lo,hi])=>lo===hi?String(lo):lo+"–"+hi;
      const cells=[span(r.am),span(r.pm),r.next].map(s=>"<td>"+s+"</td>").join("");
      for(const [,lang,article] of articles)assert.ok(article.includes(cells),lang);
    }
    if(slug==="portugal")assert.deepEqual(stats[1].pm,[77,77]);
    if(slug==="umm-al-qura")assert.deepEqual(stats[1].pm,[90,90]);
  });
}

test("Singapore study checks the claimed differences against the 1 Jan 2026 MUIS row",()=>{
  const base={date:"2026-01-01",latitude:1.3521,longitude:103.8198,timezone:"Asia/Singapore"};
  const sg=calculatePrayerEvents({...base,method:"singapore"});
  const pk=calculatePrayerEvents({...base,method:"karachi"});
  assert.deepEqual([sg.fajr,sg.sunrise,sg.maghrib,sg.isha].map(e=>e.time),["05:43","07:07","19:10","20:24"]);
  assert.equal(pk.fajr.utcMinute-sg.fajr.utcMinute,9);
  assert.equal(pk.isha.utcMinute,sg.isha.utcMinute);
});

test("Tehran can retain sunset when the 4.5 degree crossing is unavailable",()=>{
  for(const [latitude,atSunset] of [[62,true],[41,false]]){
    const base={date:"2027-06-21",latitude,longitude:10.7522,timezone:"Europe/Oslo"};
    const sunset=calculatePrayerEvents({...base,method:"mwl"}).maghrib;
    const tehran=calculatePrayerEvents({...base,method:"tehran"});
    assert.equal(tehran.maghrib.utcMinute===sunset.utcMinute,atSunset);
    assert.ok(tehran.maghrib.utcMinute>=sunset.utcMinute && tehran.maghrib.utcMinute<tehran.isha.utcMinute);
  }
});
