import {readFileSync as read, writeFileSync} from "node:fs";
import assert from "node:assert/strict";
const load=path=>JSON.parse(read(process.argv[2]+"/"+path));
const horizon=JSON.parse(read("site/calendar/review/archive-horizon.json")).samples;
const pairs=load("asia26/report.json");
assert.deepEqual(Object.keys(pairs).sort(),Object.keys(horizon).sort());
const regions={},shortDays=[];
for(const [id,p] of Object.entries(pairs)){
 const r=horizon[id];
 assert.equal(p.date,r.date);
 assert.equal(p.region,r.region);
 assert.ok(p.linkedData);
 assert.equal(p.morning,Math.max(150,p.morning+p.sunrise+7));
 assert.equal(p.afternoon,Math.max(150,p.afternoon-p.maghrib+7));
 const x=regions[r.region]??={checked:0,regular:0};
 x.checked++;
 if(p.sunrise===-7&&p.maghrib===7)x.regular++;
 else shortDays.push({id,...p});
 const [a,b]=r.seconds;
 const rise=a+60*(p.sunrise+7),set=b+60*(p.maghrib-7),mid=(rise+set)/2;
 assert.equal(r.shift,Math.abs(mid)>=90&&Math.abs(mid)<=300&&Math.abs(rise-set)<=60?Math.round(mid/60):0);
}
const {paired,results}=load("jakim26/report.json");
const solar=load("jakim26/checked.json");
assert.deepEqual(paired.petaling,solar.federalMinusPetaling.slice(1).map(d=>d[0]));
writeFileSync("site/calendar/review/calendar-crosschecks.json",JSON.stringify({regions,shortDays,paired,results,solar},null,2)+"\n");
