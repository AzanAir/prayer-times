import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {methods} from "../dist/index.js";
import {calendars} from "../research/calendar-sources.mjs";
import {stats} from "../research/calendar-tables.mjs";
const read=name=>readFileSync(new URL("../site/"+name,import.meta.url),"utf8");
test("Calendar counts include the exact minute and keep missing events separate",()=>{
 assert.deepEqual(stats([{"-2":1,"-1":2,0:4,1:1,3:2}]),[10,4,7,8,3,3,"1.100",3]);
 assert.deepEqual(stats([{}]),[0,0,0,0,0,0,null,null]);
 assert.deepEqual(stats(JSON.parse(read("calendar/diyanet.json")).hist).slice(0,3),[1641522,1483215,1599745]);
});
test("Each method has a bilingual comparison, linked references and consistent downloads",()=>{
 const index=read("accuracy.html"),csv=read("calendar/summary.csv");
 assert.equal(Object.keys(calendars).length,22);
 assert.equal(csv.trim().split("\n").length,155);
 for(const slug of new Set([...methods,"diyanet"])){
  const source=calendars[slug];
  assert.equal(source.length,9);
  assert.notEqual(new URL(source[4]).hostname,"github.com");
  if(slug==="kemenag"){
   assert.equal(source[0],"relay");
   assert.equal(source[4],"https://simbi.kemenag.go.id/jadwal-sholat");
   const panel=read("methods/kemenag.html").split('id="calendar"')[1];
   for(const label of ["Official calendar","Resmî takvim","Test data archive","Test verisi arşivi"])assert.ok(panel.includes(label));
   assert.ok(panel.includes("9d68d1ae5b7f57a2648fb631801146b8a60c40c7/Times/Jakarta-Indonesia.json"));
  }
  const path=slug==="diyanet"?"diyanet/index.html":"methods/"+slug+".html";
  const page=read(path).split('id="calendar"')[1].split('id="study"')[0];
  assert.doesNotMatch(page,/NaN|Infinity|undefined/);
  for(const lang of ["tr","en"]){
   assert.ok(index.includes(path+"?lang="+lang+"#calendar"));
   assert.ok(page.includes('class="panel calendar-panel" lang="'+lang+'"'));
  }
  for(const url of [source[2],source[4]]){
   assert.equal(new URL(url).protocol,"https:");
   assert.ok(page.includes(url.replaceAll("&","&amp;")));
  }
  const d=JSON.parse(read("calendar/"+slug+".json"));
  assert.equal(d.hist.length,6);
  assert.ok(d.start<=d.end);
  if(slug!=="diyanet")assert.equal(d.points.length,d.locations);
  const rows=read("calendar/"+slug+".csv").trim().split("\n").slice(1);
  assert.equal(rows.length,7);
  assert.ok(csv.includes(rows.join("\n")));
  const missing={karachi:[2],tehran:[3,5]}[slug]||[];
  d.hist.forEach((h,i)=>{
   const n=Object.values(h).reduce((a,b)=>a+b,0);
   assert.equal(n,missing.includes(i)?0:slug==="tunisia"&&i!==4?40:d.days,slug+" "+i);
   assert.equal(+rows[i].split(",")[8],n);
  });
 }
});
test("Calendar navigation and dawn labels survive site regeneration",()=>{
 assert.match(read("accuracy.html"),/<title>Calendar comparisons for 22 methods/);
 assert.match(read("navigation.js"),/Takvim karşılaştırmaları/);
 assert.match(read("pages.js"),/accuracy\.html\?lang=.*#world/);
 assert.match(read("diyanet/index.html"),/Diyanet’in yayımladığı imsak/);
 for(const slug of methods){
  const html=read("methods/"+slug+".html").split('id="calendar"')[1].split('id="study"')[0];
  assert.match(html,/Sabah \(Fajr\)/);
  assert.ok(html.includes("On dakika önceki ayrı imsak"));
 }
});
