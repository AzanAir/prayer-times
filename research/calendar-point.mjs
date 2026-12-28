import assert from "node:assert/strict";

// The archive key records which lookup was used at download time.
// A provider district and a saved catalog location can be different towns.
export function calendarPoint(points, {id, url}) {
  const point = points.get(id);
  assert(point, id);
  const source = url && new URL(url);
  const kirovsk = source && source.origin === "https://namazvakitleri.diyanet.gov.tr"
    && /^\/[a-z]{2}-[A-Z]{2}\/16010(?:\/|$)/.test(source.pathname);
  if (id !== "NMV5Q") {
    assert(!kirovsk, "Unexpected archive key for Diyanet 16010");
    return point;
  }
  assert(kirovsk, "Verify Diyanet 16010 before using the Leningrad reference");
  assert.equal(point.countryCode, "RU");
  // No catalog ID belongs to this independent comparison point.
  return {city:"Кировск (Leningrad Oblast) · Russia", countryCode:"RU",
    timezone:"Europe/Moscow", latitude:59.88002, longitude:30.99549};
}

// Timetable-specific comparison sites. Never use these as catalog edits or as
// replacements for a location ID. Keep the unadjusted sample for comparison.
export const publisherSites = {
  mwl: {id:"Southall UB2 5NS",latitude:51.497428,longitude:-0.399292,timezone:"Europe/London",
    source:"https://api.postcodes.io/postcodes/ub25ns"},
  isna: {id:"Islamic Centre of Kingston",latitude:44.28452,longitude:-76.54206,timezone:"America/Toronto",
    source:"https://mapcarta.com/W656853729"},
};
