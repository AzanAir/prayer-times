import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {calculateDiyanetEstimate} from "../dist/index.js";
const a=JSON.parse(readFileSync(new URL("../site/calendar/review/hargeisa63.json",import.meta.url)));
test("Hargeysa stays distinct from a namesake and from the Owdweyne archive lookalike",()=>{
 const {city,catalog,other,mosque,gis,nearest}=a.controls;
 assert.deepEqual(catalog.point,[9.5612168,44.0669251]);
 assert.equal(city.district,"Hargeysa");
 assert.equal(other.district,"Jilib");
 assert.equal(nearest.district,"Owdweyne");
 assert.equal(city.km,.163);
 assert.ok(other.km>1000&&nearest.km>116&&a.nearestKm>9);
 for(const p of [city,catalog,mosque,gis]){
  assert.ok(p.km<1);
  assert.equal(p.hits[2][1],0);
  assert.ok(p.hits[2][3]<=16);
 }
 assert.ok(nearest.hits.every(e=>e[1]===365));
});
test("The district population and vertex screens distinguish all three tolerances",()=>{
 assert.equal(a.total,11283);
 assert.equal(a.settlements.n,431);
 assert.equal(a.boundary.n,254);
 assert.deepEqual(a.settlements.count.map(c=>c.pass),[0,29,97]);
 assert.deepEqual(a.boundary.count.map(c=>c.pass),[0,25,34]);
 assert.deepEqual(a.settlements.count.map(c=>c.closestKm),[null,58.823,31.843]);
 assert.deepEqual(a.settlements.count[0].passes,[0,0,2,0,0,0]);
});
test("Hargeysa noon threshold restricts the district to a box whose earliest December sunrise fails",()=>{
 const {bound:b,minLongitude:L}=a;
 assert.ok(L[0]>b.cutoff&&L[0]-b.cutoff<.0001);
 assert.equal(L[0]-L[1],.25);
 assert.equal(L[1]-L[2],.25);
 assert.ok(b.latitude<b.south&&b.longitude>b.eastLimit);
 assert.deepEqual(b.exceptions.map(e=>e.date.slice(-2)),["17","19","21","23","25"]);
 for(const {date,delta} of b.exceptions){
  assert.ok(delta>1);
  const rise=(latitude,longitude)=>calculateDiyanetEstimate({date,latitude,longitude,countryCode:"SO",timezone:"Africa/Mogadishu",diyanetProfile:"world",polar:"seasonal"}).sunrise.utcMinute;
  const earliest=rise(b.latitude,b.longitude);
  for(const lat of [b.south,9.85,9.94,10,11])for(const lon of [b.cutoff,44.85,b.eastLimit])assert.ok(rise(lat,lon)>=earliest);
 }
});
