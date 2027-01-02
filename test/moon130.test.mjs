import test from "node:test";
import assert from "node:assert/strict";
import {calendars} from "../research/calendar-sources.mjs";
import report from "../site/calendar/review/moon130.json" with {type:"json"};
import routes from "../site/calendar/review/routes67.json" with {type:"json"};
import paired from "../site/calendar/review/moon123.json" with {type:"json"};

test("Archived London red calendar and explicit red option share one denominator",()=>{
 const london=paired.rows.find(r=>r.id===report.id&&r.year===report.year);
 assert.equal(report.url,calendars.moonsighting[4]);
 assert.equal(report.url,london.redUrl);
 assert.equal(report.sha256,london.redHash);
 assert.equal(report.days,365);
 const baseline=routes.results.find(m=>m.method==="moonsighting").events;
 assert.deepEqual(report.rows.map(r=>r.original),baseline.map(e=>e.localInput.hits));
 assert.deepEqual(report.rows.map(r=>r.explicit),[...london.other,london.red]);
 assert.deepEqual(report.rows.slice(0,5).map(r=>r.lostExact+r.gainedExact),[0,0,0,0,0]);
 assert.deepEqual(report.rows[5],{event:"isha",original:[81,102,104,109],explicit:[342,365,365,365],lostExact:4,gainedExact:265});
 assert.deepEqual(report.before,routes.summary.passing.localInput);
 assert.deepEqual(report.after,[3,93,105,117]);
});
