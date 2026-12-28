import SolarCoordinates from "./vendor/adhan/SolarCoordinates.js";
import Astronomical from "./vendor/adhan/Astronomical.js";

// Minutes from the Unix epoch. solarDay is the UTC day used for local noon.
// Airless solar centre. The 8.8 arcsecond solar horizontal parallax is
// projected onto the vertical for an observer on a spherical Earth.
export function risingDawn(solarDay: number, latitude: number, longitude: number) {
  return twilightCrossing(solarDay, latitude, longitude, "fajr");
}

export function twilightCrossing(solarDay: number, latitude: number, longitude: number, event: "fajr" | "isha") {
  const evening = event === "isha";
  const angle = evening ? 17 : 18;
  function altitude(minute: number) {
    const solar = new SolarCoordinates(2440587.5 + minute / 1440);
    const hourAngle = solar.apparentSiderealTime + longitude - solar.rightAscension;
    const h = Astronomical.altitudeOfCelestialBody(latitude, solar.declination, hourAngle);
    return h - (8.8 / 3600) * Math.cos(h * Math.PI / 180);
  }
  const midnight = solarDay * 1440 - 4 * longitude;
  function extremum(center: number, direction: 1 | -1) {
    let lo = center - 60, hi = center + 60;
    for (let i = 0; i < 30; i++) {
      const a = (2 * lo + hi) / 3, b = (lo + 2 * hi) / 3;
      if (direction * altitude(a) < direction * altitude(b)) hi = b;
      else lo = a;
    }
    return (lo + hi) / 2;
  }
  let lo = extremum(midnight + (evening ? 1440 : 0), 1), hi = extremum(midnight + 720, -1);
  const depth = -altitude(lo);
  // A minute of arc is a conservative screening band, not an error guarantee.
  const clearance = Math.min(depth - angle, altitude(hi) + angle);
  if (!Number.isFinite(clearance) || Math.abs(clearance) <= 1 / 60)
    return { status: "uncertain" as const, depth, crossing: null };
  if (clearance < 0)
    return { status: "absent" as const, depth, crossing: null };
  for (let i = 0; i < 24; i++) {
    const middle = (lo + hi) / 2;
    if (altitude(middle) < -angle) lo = middle;
    else hi = middle;
  }
  return { status: "crossing" as const, depth, crossing: (lo + hi) / 2 };
}
