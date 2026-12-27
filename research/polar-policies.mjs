// Offline comparison. See polar-policies.md for reference selection and limitations.
import { readFileSync } from "node:fs";
import { calendarPoint } from "./calendar-point.mjs";
import assert from "node:assert/strict";
import { estimate } from "./replay-estimate.mjs";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import { offsetResolver } from "../dist/timezone.js";

const read = f => JSON.parse(readFileSync(f, "utf8"));
const [catalog, archive, calibration, ephemeris, ...extras] = process.argv.slice(2);
const points = new Map(read(catalog).map(p => [p.id, p]));
const calendars = [...read(archive), read(calibration)];
const ids = new Set(calendars.map(c => c.id));
assert.equal(ids.size, 26);
assert.equal(calendars.length, ids.size);
const extra = new Map();
for (const path of extras) extra.set(path.split("/").pop().split(".")[0], await import(path));
const sky = new Map();
for (const line of readFileSync(ephemeris, "utf8").trim().split(/\r?\n/)) {
  const [id, date, ...events] = line.split(",");
  if (!ids.has(id)) continue;
  assert.equal(events.length, 6);
  assert(!sky.has(id + date));
  sky.set(id + date, events.map(x => x ? Number(x) : NaN));
}
const keys = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const start = Date.UTC(2027, 0, 1) / 86400000;
const dates = Array.from({length: 365}, (_, i) => new Date((start + i) * 86400000).toISOString().slice(0, 10));
const valid = t => t.every((v, i) => Number.isFinite(v) && (!i || v > t[i-1]));
function direct(day, point) {
  const s = new SolarTime(new Date(day * 86400000), point);
  return [s.hourAngle(-18, false)*60, s.sunrise*60-7, s.transit*60+5,
    s.afternoon(1)*60+4, s.sunset*60+7, s.hourAngle(-16, true)*60].map(Math.round);
}
function closest(day, point) {
  for (let distance = 0; distance <= 183; distance++) {
    for (const shift of distance ? [distance, -distance] : [0]) {
      const t = direct(day + shift, point);
      if (valid(t)) return t;
    }
  }
  throw Error(point.id);
}
function publicTimes(p, i, polar) {
  const e = estimate({...p, date: dates[i] ?? new Date((start+i)*86400000).toISOString().slice(0,10), diyanetProfile: "world", polar});
  return keys.map(k => e[k].utcMinute - (start+i)*1440);
}
// Compare twilight rules on identical horizon-trial rise/set anchors.
// The night connects two actual adjacent solar dates. Never split a civil day.
function portions(i, base, raw, morning, evening) {
  const times = base[i].slice();
  {
    const limit = times[1] - (1440 + times[1] - base[i-1][4])*morning;
    times[0] = Math.round(Number.isFinite(raw[i][0]) ? Math.max(limit, raw[i][0]) : limit);
  }
  {
    const limit = times[4] + (1440 + base[i+1][1] - times[4])*evening;
    times[5] = Math.round(Number.isFinite(raw[i][5]) ? Math.min(limit, raw[i][5]) : limit);
  }
  return times;
}
console.log("id,date,sky,method,event,utcRelative,clock,reference,delta,jump,orderError,shortDay,earlySet");
for (const record of calendars) {
  const {id,days} = record;
  const p = calendarPoint(points, record);
  // Leningrad is outside this polar cohort. Its namesake's ephemeris is unrelated.
  if (!p.id) continue;
  const offset = offsetResolver(p.timezone);
  const observed = new Map(days.map(([date,...clocks]) => [date,clocks]));
  assert.deepEqual(days.map(d=>d[0]),dates.filter(d=>id!=="ETBMX" || d<"2027-05-01" || d>"2027-08-14"));
  const base = dates.map((_,i)=>publicTimes(p,i,"seasonal-horizon"));
  base[-1] = publicTimes(p,-1,"seasonal-horizon");
  base[365] = publicTimes(p,365,"seasonal-horizon");
  const raw = dates.map((_,i)=>direct(start+i,p));
  const methods = new Map([
    ["seasonal",i=>publicTimes(p,i,"seasonal")],
    ["horizon",i=>base[i]],
    ["latitude",i=>publicTimes(p,i,"nearest-latitude")],
    ["day",i=>closest(start+i,p)],
    ["seventh",i=>portions(i,base,raw,1/7,1/7)],
    ["angle",i=>portions(i,base,raw,18/60,16/60)],
    ["half",i=>portions(i,base,raw,1/2,1/2)],
  ]);
  for (const [label,mod] of extra)
    methods.set(label,i=>mod.experimentalMinutes(start+i,p.latitude,p.longitude,false,undefined,"seasonal-horizon").map(v=>v-(start+i)*1440));
  for (const [name,fn] of methods) {
    let prev;
    const records = [];
    for (const [i,date] of dates.entries()) {
      const [,rise,set,dawn,night] = sky.get(id+date);
      const group = !Number.isFinite(rise+set) ? "polar" : !Number.isFinite(dawn+night) ? "twilight" : "ordinary";
      const times = fn(i);
      const order = !valid(times) || (prev && prev[5]>=1440+times[0]);
      const duration = times[4]-times[1];
      for (const [j,key] of keys.entries()) {
        const utc = (start+i)*1440+times[j];
        const local = (utc+offset(utc)+1440)%1440;
        const ref = observed.get(date)?.[j];
        if (ref) assert.match(ref,/^(?:[01]\d|2[0-3]):[0-5]\d$/);
        const delta = ref ? (local-Number(ref.slice(0,2))*60-Number(ref.slice(3))+2160)%1440-720 : "";
        records.push([id,date,group,name,key,times[j],local,ref,delta,prev ? Math.abs(times[j]-prev[j]) : "",
          Number(Boolean(order)),Number(duration<300 || duration>1140),Number(times[4]<set-1)].join(","));
      }
      prev = times;
    }
    console.log(records.join("\n"));
  }
}
