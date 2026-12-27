import test from "node:test";
import assert from "node:assert/strict";
import { calendarPoint } from "../research/calendar-point.mjs";

test("Diyanet 16010 uses a separate town without moving saved Kirovsk", () => {
  const id = "NMV5Q";
  const url = "https://namazvakitleri.diyanet.gov.tr/en-US/16010/prayer-time-for-kirovsk";
  const saved = Object.freeze({id, countryCode:"RU", latitude:67.615433, longitude:33.67265});
  const other = {id:"3EBFT"};
  const points = new Map([[id,saved],[other.id,other]]);
  const ref = calendarPoint(points,{id,url});
  assert.deepEqual([ref.latitude, ref.longitude, ref.timezone], [59.88002,30.99549,"Europe/Moscow"]);
  assert.equal(ref.id, undefined);
  assert.equal(points.get(id), saved);
  assert.equal(calendarPoint(points,other), other);
  assert.throws(()=>calendarPoint(points,{id}), /16010/);
  assert.throws(()=>calendarPoint(points,{id,url:url.replace("16010","160100")}), /16010/);
  assert.throws(()=>calendarPoint(points,{id,url:url.replace("diyanet.gov.tr","example.org")}), /16010/);
  assert.throws(()=>calendarPoint(points,{id:other.id,url}), /16010/);
});
