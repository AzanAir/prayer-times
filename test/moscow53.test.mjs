import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const {comparisons,summary}=JSON.parse(readFileSync(new URL("../site/calendar/review/moscow53.json",import.meta.url)));
test("The dated 2025 DUM RF poster agrees with its regional calendar, not the older table",()=>{
 assert.deepEqual(comparisons.htmlVs2024,Array(6).fill(31));
 assert.deepEqual(comparisons.htmlVs2025,[0,0,0,1,0,1]);
 assert.deepEqual(comparisons.official2025VsRegion,Array(6).fill(31));
});
test("Moscow kilometre zero offers no solution for the historical Fajr transition",()=>{
 for(const y of [2025,2026]){
   assert.deepEqual(summary[y][1].base,Array(6).fill(365));
   assert.deepEqual(summary[y][1].alt,Array(6).fill(365));
   assert.equal(summary[y][0].loss.reduce((a,b)=>a+b),y===2025?32:37);
 }
 assert.equal(summary[2023][3].loss[0],1);
});
