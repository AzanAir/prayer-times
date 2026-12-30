// Offline only, after building dist. Arguments: primary 2027 directory and
// supplemental directory with {id}-{year}.html. Redirect stdout for the report.
// node research/moon-restored56.mjs /private/tmp/msp27 /private/tmp/aztarget
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readCalendar, minute } from "./moonsighting-calendar.mjs";
import SolarTime from "../dist/vendor/adhan/SolarTime.js";
import { calculateOvernightEvents, calculateCheckedOvernightEvents } from "../dist/index.js";

const [primary, supplemental] = process.argv.slice(2);
assert.ok(primary && supplemental, "Provide two offline calendar directories");
const catalog = JSON.parse(readFileSync(new URL("../../location-catalog/locations.json", import.meta.url)));
const ids = "39R3H 3EBFT 3Y334 7QE3N 7TTAQ 95T48 9CKH9 C8R66 ERCVS ETBMX HNXRV MQ97H NJCPV NMV5Q QRXES RXJ9F SYTL9 SYUH4 VG6LA WP2YG X5PMH".split(" ");
const delta = (a,b) => (a-b+2160)%1440-720;
const score = () => ({published:0, available:0, within:[0,0,0,0]});
function count(s, diff) {
  if (diff === undefined) return; // unavailable reference
  s.published++;
  if (diff === null) return; // rejected calculation
  s.available++;
  for (let k=0;k<=3;k++) s.within[k] += +(diff <= k);
}
const profiles = {
  "method-2": {moonsightingProfile:"method-2"},
  "method-2-previous-night": {moonsightingProfile:"method-2-previous-night"},
  "method-2-seventh": {moonsightingProfile:"method-2", highLatitude:"seventh"},
  "method-2-previous-night-seventh": {moonsightingProfile:"method-2-previous-night", highLatitude:"seventh"}
};
const results = Object.fromEntries(Object.keys(profiles).map(key=>[key,{
  ordered:0, failures:{}, imsakAtFajr:0, orderedLostVsDefault:0, orderedGainedVsDefault:0,
  isha:score(), fajr:score(), both:score(), bothWhenReferenceOrdered:score()
}]));
const reference = {
  bothEveningHorizons:0, sameRowIshaSeventhWithinOne:0, tiedMaghribIsha:0,
  missingFirstSunriseWithIsha:0, delaysAfterMaghrib:{}, missingIsha:0,
  sameRowNextFajrSeventhWithinOne:0, ordered:0
};
const sha256 = {};
function pair(input, date) {
  try {
    const evening = calculateOvernightEvents(input);
    const {events:morning,imsakAtFajr} = calculateCheckedOvernightEvents({...input,date},false);
    const events = [evening.maghrib, evening.isha, morning.fajr, morning.sunrise];
    assert.ok(events.slice(1).every((e,k)=>e.utcMinute>events[k].utcMinute));
    return {isha:minute(evening.isha.time),fajr:minute(morning.fajr.time),imsakAtFajr};
  } catch (e) {
    if (!(e instanceof RangeError) || !["local_prayer_unresolved","local_prayer_night_collision"].includes(e.message)) throw e;
    return {error:e.message};
  }
}
for (const year of [2027,2025,2026,2028]) {
  for (const id of year===2027 ? ids : ["MQ97H","RXJ9F"]) {
    const p = catalog.find(q=>q.id===id);
    const file = year===2027 ? join(primary,id+".html") : join(supplemental,id+"-"+year+".html");
    const table = readCalendar("",p,year,2,file,true);
    sha256[id+"-"+year] = table.sha256;
    const solar = table.days.map(day=>new SolarTime(new Date(day.date),p));
    const indices = solar.flatMap((s,i)=>!Number.isFinite(s.sunrise) && Number.isFinite(s.sunset) &&
      Number.isFinite(solar[i+1]?.sunrise) && 24+solar[i+1].sunrise>s.sunset ? [i] : []);
    assert.equal(indices.length,1);
    const j = indices[0];
    const evening = table.days[j], morning = table.days[j+1];
    const [,rise,,,maghrib,isha] = evening.clocks;
    const [fajr,nextRise,,,nextMaghrib] = morning.clocks;
    assert.ok([fajr,nextRise,nextMaghrib].every(Number.isInteger));
    assert.equal(isha===null,maghrib===null);
    // Compare the provider's own printed clocks separately. The HTML has no day offsets.
    const expectedFajr = nextRise - delta(nextRise,nextMaghrib-3)/7;
    reference.sameRowNextFajrSeventhWithinOne += +(Math.abs(delta(fajr,expectedFajr))<=1);
    const ordered = isha!==null && delta(isha,maghrib)>0 && delta(fajr,isha)>0 && delta(nextRise,fajr)>0;
    reference.ordered += +ordered;
    if (isha===null) reference.missingIsha++;
    else if (rise===null) {
      reference.missingFirstSunriseWithIsha++;
      const delay = delta(isha,maghrib);
      reference.delaysAfterMaghrib[delay] = (reference.delaysAfterMaghrib[delay]??0)+1;
    } else {
      reference.bothEveningHorizons++;
      reference.tiedMaghribIsha += +(isha===maghrib);
      const expectedIsha = maghrib-3+delta(rise,maghrib-3)/7;
      reference.sameRowIshaSeventhWithinOne += +(Math.abs(delta(isha,expectedIsha))<=1);
    }
    let baseline;
    for (const [key,options] of Object.entries(profiles)) {
      const row = results[key];
      const prediction = pair({...p,date:evening.date,method:"moonsighting",...options},morning.date);
      baseline ??= prediction;
      if (prediction.error) {
        row.failures[prediction.error] = (row.failures[prediction.error]??0)+1;
        row.orderedLostVsDefault += +!baseline.error;
      } else {
        row.ordered++;
        row.orderedGainedVsDefault += +!!baseline.error;
        row.imsakAtFajr += +prediction.imsakAtFajr;
      }
      const dI = isha===null ? undefined : prediction.error ? null : Math.abs(delta(prediction.isha,isha));
      const dF = prediction.error ? null : Math.abs(delta(prediction.fajr,fajr));
      const both = isha===null ? undefined : prediction.error ? null : Math.max(dI,dF);
      count(row.isha,dI);
      count(row.fajr,dF);
      count(row.both,both);
      if (ordered) count(row.bothWhenReferenceOrdered,both);
    }
  }
}
console.log(JSON.stringify({
  source:"https://www.moonsighting.com/praytable.php?year=2027&tz=Europe/Oslo&lat=69.683661&lon=18.975338&method=2&both=false&time=0",
  selection:"First sunset with no sunrise on the solar date and a physical sunrise the next day. One per saved city-year, 21 locations in 2027 plus two in 2025, 2026 and 2028.",
  scoring:"Within arrays are cumulative 0/1/2/3 minute hits. Published includes rejected calculations. Available requires a strictly ordered checked local pair. Reference order uses shortest signed clock gaps from Maghrib through next sunrise. Both uses the larger of the two errors.",
  limitation:"The printed same-row seventh diagnostic uses Maghrib minus three minutes as sunset. Printed clocks omit day offsets. This is a transition diagnostic, excluded from method-wide coverage.",
  nights:Object.keys(sha256).length, reference, results, sha256
},null,2));
