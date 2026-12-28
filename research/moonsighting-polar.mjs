// Offline only. One saved praytable.php HTML response per catalog ID.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { calculatePrayerEvents as calculate } from "../dist/index.js";

import {classifyReference} from "./moonsighting-order.mjs";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import Coordinates from "../dist/vendor/adhan/Coordinates.js";
import CalculationParameters from "../dist/vendor/adhan/CalculationParameters.js";
import {computePrayerTimesForDay} from "../dist/vendor/adhan/PrayerTimesCalculation.js";

// Sensitivity analysis only. Preserve the previous latitude and one minute of separation.
function capped(p,date,latitude,gap,base) {
  const params = new CalculationParameters("MoonsightingCommittee",18,18,0);
  params.shafaq = "ahmer";
  params.highLatitudeRule = "twilightangle";
  params.adjustments.dhuhr = Math.min(5,gap-1);
  params.adjustments.maghrib = 3;
  const row = computePrayerTimesForDay(new Coordinates(latitude,p.longitude),date,params);
  assert.ok(row.isValid);
  const a = keys.map(k=>row[k].getTime()/60000);
  assert.deepEqual(a.slice(0,5),base.slice(0,5).map((v,i)=>v+(i===2?params.adjustments.dhuhr:offsets[i])));
  return a;
}

const dir = process.argv[2];
const catalog = JSON.parse(readFileSync(new URL("../../location-catalog/locations.json", import.meta.url)));
const keys = ["fajr","sunrise","dhuhr","asr","maghrib","isha"];
const dates = Array.from({length:365}, (_,i) => new Date(Date.UTC(2027,0,i+1)));
const clocks = events => keys.map(k => events[k].utcMinute);
const offsets = [0,0,5,0,3]; // Isha uses another twilight curve.
const affected = (a,b) => offsets.some((v,i) => b[i]-a[i] !== v);
const preview = {moonsightingProfile:"method-2"};
const samples = [];
const geometry = [];
const breakdown = [];
const metrics = () => ({days:0, available:0, matched:0, missing:0, unordered:0, forced:0,
  noonAsr:0, asrMaghrib:0, otherMisses:0, matchedOnOrderedDays:0, clocksOnOrderedDays:0});
const yearly = metrics();
const ids = [];
const counts = {};
const input = (p,date) => ({...p,date,method:"moonsighting"});

function proxy(options,expected) {
  for (let latitude=options.latitude; latitude>0; latitude-=0.5) {
    try {
      const row = calculate({...options,latitude,polar:"unresolved"});
      if (expected) for (const k of [1,2,4]) assert.equal(clocks(row)[k],expected[k]);
      return latitude;
    } catch (e) {
      if (e.message !== "local_prayer_unresolved") throw e;
    }
  }
  throw Error("No matching latitude");
}

function readTable(p) {
  const html = readFileSync(join(dir,p.id+".html"),"utf8");
  assert.ok(html.includes('latitude is '+p.latitude+', the longitude is '+p.longitude+', and the timezone is '+p.timezone), p.id);
  for (const label of ["2027","Asr(S)","Isha(S)"]) assert.ok(html.includes(label));
  const rows = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(m =>
    [...m[1].matchAll(/<td\b[^>]*>(.*?)<\/td>/gis)].map(n=>n[1].trim())).filter(r=>r.length);
  assert.equal(rows.length,365);
  return rows.map(([label,...row],i)=>{
    assert.equal(label.replace(/\s+/g," "), dates[i].toUTCString().replace(/^(\w+), (\d+) (\w+) .*/,"$3 $2 $1"));
    assert.equal(row.length,6);
    return row.map(s=>{
      if (s==="-----") return null;
      assert.match(s,/^(?:[01]\d|2[0-3]):[0-5]\d$/);
      return Number(s.slice(0,2))*60+Number(s.slice(3));
    });
  });
}

function record(group,i,a,b) {
  const stats = counts[group] ??= keys.map(()=>({n:0,base:0,preview:0,better:0,worse:0,lost:0}));
  if (a===null) return;
  const s = stats[i];
  s.n++;
  if (Math.abs(a)<=1) s.base++;
  if (Math.abs(b)<=1) s.preview++;
  if (Math.abs(a)<=1 && Math.abs(b)>1) s.lost++;
  if (Math.abs(a)>Math.abs(b)) s.better++;
  if (Math.abs(a)<Math.abs(b)) s.worse++;
}

for (const p of catalog) {
  if (!existsSync(join(dir,p.id+".html"))) continue;
  ids.push(p.id);
  const table = readTable(p);
  const location = metrics();
  for (const [j,d] of dates.entries()) {
    const date = d.toISOString().slice(0,10);
    const o = input(p,date);
    const base = calculate(o), next = calculate({...o,...preview});
    const a = clocks(base), b = clocks(next);
    const partial = !next.sunrise.estimated && next.asr.estimated;
    const original = partial || (next.sunrise.estimated && (!next.fajr.estimated || !next.asr.estimated)) ?
      calculate({...o,...preview,latitude:proxy({...o,...preview},partial ? null : b),polar:"unresolved"}) : next;
    const moved = affected(a,clocks(original));
    // Compare wall clocks only. The table contains no day offset.
    const delta = events => keys.map((k,i)=>{
      const ref = table[j][i];
      if (ref===null) return null;
      const [h,m] = events[k].time.split(":").map(Number);
      return (h*60+m-ref+2160)%1440-720;
    });
    const old = delta(base), current = delta(next);
    if (process.argv[4]) geometry.push(JSON.stringify({
      id:p.id,date,lat:p.latitude,lon:p.longitude,tz:p.timezone,diffs:current,
      noonAsrGap:table[j][3]-table[j][2],
      est:keys.map(k=>next[k].estimated),utc:b.map(m=>m-d.getTime()/60000)
    }));
    const prior = delta(original);
    const {ordered,conflicts} = classifyReference(table[j]);
    // With at most one contradictory pair per row the bound counts distinct
    // lost readings. Reject future overlapping conflicts pending review.
    assert.ok(conflicts.length<=1, JSON.stringify([p.id,date,table[j],conflicts]));
    const available = current.filter(v=>v!==null).length;
    const matched = current.filter(v=>v!==null && Math.abs(v)<=1).length;
    for(const entry of [location,yearly]) {
      entry.days++;
      entry.available+=available;
      entry.matched+=matched;
      entry.missing+=6-available;
      entry.unordered+=Number(!ordered);
      entry.forced+=conflicts.length;
      entry.otherMisses+=available-matched-conflicts.length;
      if(ordered) {
        entry.matchedOnOrderedDays+=matched;
        entry.clocksOnOrderedDays+=available;
      }
      for(const [a,b] of conflicts){
        assert.ok((a===2 && b===3)||(a===3 && b===4));
        entry[a===2?"noonAsr":"asrMaghrib"]++;
      }
    }
    for (let i=0;i<6;i++) {
      record("change",i,prior[i],current[i]);
      record("annual",i,old[i],current[i]);
      if (moved) record("moved",i,old[i],current[i]);
    }
    // A real -18° crossing can survive the polar night even without sunrise.
    const solar = new SolarTime(d,new Coordinates(p.latitude,p.longitude));
    const daylight = solar.sunset-solar.sunrise;
    if (Number.isFinite(daylight) && (daylight<6 || daylight>18)) {
      const substitute = calculate({...o,...preview,latitude:60});
      const test = delta(substitute);
      for (const k of [0,5]) record("sixty",k,current[k],test[k]);
    }
    const winter = !Number.isFinite(solar.sunrise) && !Number.isFinite(solar.sunset)
      && p.latitude-solar.solar.declination>90;
    const localAngle = [0,5].map(i=>{
      const hour = solar.hourAngle(-18,i===5);
      if (!winter || !Number.isFinite(hour) || old[i]===null || next.fajr.estimated) return null;
      const minute = Math.round(hour*60)+d.getTime()/60000;
      if (i===0 ? minute>=b[1] : minute<=b[4]) return null;
      const diff = (old[i]+minute-a[i]+2160)%1440-720;
      if (Math.abs(diff)>1) console.log(p.id,date,i,diff,old[i],table[j]);
      record(moved ? "nightSample" : "nightControl",i,prior[i],current[i]);
      return diff;
    });
    if (next.sunrise.estimated && !next.asr.estimated) record("shadow",3,prior[3],current[3]);
    if (partial) for (let k=0;k<6;k++) record("localHorizon",k,prior[k],current[k]);
    if (!moved) continue;
    const from = proxy(o,a), to = proxy({...o,...preview},clocks(original));
    assert.equal(base.asr.estimated,from!==p.latitude);
    assert.ok(next.asr.estimated);
    assert.ok(to<from);
    const gap = a[3]-a[2];
    const test = capped(p,d,from,gap,a);
    const trial = old.map((v,i)=>v===null ? null : v+test[i]-a[i]);
    for (let i=0;i<6;i++) record("capped",i,old[i],trial[i]);
    const reason = gap<=5 ? "noon-asr" : a[5]-a[4]<=3 ? "sunset-isha" : "review";
    const score = diffs => diffs.reduce((sum,v)=>sum+Math.abs(v??0),0);
    samples.push([p.id,date,p.latitude,from.toFixed(6),to.toFixed(6),gap,b[3]-b[2],reason,
      table[j][3]-table[j][2],old.filter(v=>v!==null).length,score(current)-score(old),...old,...current,...trial,...localAngle,partial?"asr":"day",p.city]);
  }
  breakdown.push([p.id,p.city,...Object.values(location)]);
}
console.table(counts.moved);
console.table(counts.annual);
console.table(counts.capped);
console.log(samples.length, samples.filter(r=>r[7]!=="noon-asr").length);
if (process.argv[3]) {
  assert.equal(ids.length,21);
  if (process.argv[4]) writeFileSync(process.argv[4],geometry.join("\n")+"\n");
  const columns = ["id","city",...Object.keys(yearly)];
  breakdown.push(["ALL","",...Object.values(yearly)]);
  writeFileSync(process.argv[3]+"-annual.csv",[columns,...breakdown].map(r=>r.join(",")).join("\n")+"\n");
  assert.equal(samples.length,118);
  assert.equal(new Set(samples.map(r=>r[0])).size,21);
  const header = ["id","date","latitude","base_lat","preview_lat","base_noon_asr_min","preview_noon_asr_min",
    "constraint","provider_noon_asr_min","compared","change_abs_error_min",...["base","preview","trial"].flatMap(prefix=>keys.map(k=>prefix+"_"+k)),"angle_fajr","angle_isha","proxy_scope","city"];
  writeFileSync(process.argv[3]+".json",JSON.stringify(counts,null,2)+"\n");
  writeFileSync(process.argv[3]+".csv",[header,...samples].map(r=>r.join(",")).join("\n")+"\n");
}
