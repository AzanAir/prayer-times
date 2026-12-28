// Fixed 2026 replays only. Regenerate the digest from the labelled PDF columns
// with isna-column-check.py before accepting a new edition.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import report from "../site/calendar/review/isna-columns.json" with {type:"json"};
const six=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
export function verifyStarts(site,rows){
 const r=report[site];
 assert.ok(site==="kingston"||site==="newark");
 assert.deepEqual(r.columns,site==="kingston"?six:six.slice(0,2));
 assert.equal(rows.length,365);
 for(const [i,[date,...clocks]] of rows.entries()){
  assert.equal(date,new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10));
  assert.equal(clocks.length,r.columns.length);
  assert.ok(clocks.every((v,k)=>Number.isInteger(v)&&v>=0&&v<1440&&(!k||clocks[k-1]<v)));
 }
 assert.equal(createHash("sha256").update(JSON.stringify(rows)).digest("hex"),r.sha256,
  "Recheck start columns against the labelled PDF before scoring "+site);
}
