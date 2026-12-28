import Astronomical from "./vendor/adhan/Astronomical.js";
import SolarCoordinates from "./vendor/adhan/SolarCoordinates.js";

// Piecewise linear fit to East London Mosque's 2026 twilight intervals.
// Non-leap day index, minutes before adjusted sunrise and after adjusted sunset.
const anchors = [
  [0,97,97], [26,97,97], [34,97,94], [74,97,81], [86,93,78],
  [104,92,75], [118,96,71], [133,104,70], [163,121,81], [167,121,81],
  [174,119,76], [210,103,63], [240,92,70], [253,92,74], [271,87,77],
  [280,90,81], [305,97,88], [313,100,92], [333,102,97], [344,102,97],
  [364,97,97],
] as const;

export function londonTwilight(start: number) {
  const d = new Date(start);
  const index = d.getUTCMonth() === 1 && d.getUTCDate() === 29 ? 58.5 :
    (Date.UTC(2026, d.getUTCMonth(), d.getUTCDate()) - Date.UTC(2026, 0, 1)) / 86400000;
  const i = anchors.findIndex(([day]) => day >= index);
  const a = anchors[Math.max(0, i - 1)], b = anchors[i];
  const fraction = i === 0 ? 0 : (index - a[0]) / (b[0] - a[0]);
  const minutes = (k: 1 | 2) => Math.round(a[k] + (b[k] - a[k]) * fraction);
  return { dawn: minutes(1), dusk: minutes(2) };
}

// London Unified Prayer Timetable's Meeus equations at 12 UTC, Charing Cross.
// See https://londonsalahtimes.com/technical/ for the local allowances.
export function londonSolar(start: number, hanafi: boolean) {
  const rad = Math.PI / 180;
  const jd = start / 86400000 + 2440588;
  const t = Astronomical.julianCentury(jd);
  const l = Astronomical.meanSolarLongitude(t) * rad;
  const m = Astronomical.meanSolarAnomaly(t) * rad;
  const e = 0.016708634 - 0.000042037*t - 0.0000001267*t*t;
  const obliquity = Astronomical.apparentObliquityOfTheEcliptic(t, Astronomical.meanObliquityOfTheEcliptic(t));
  const y = Math.tan(rad * obliquity / 2) ** 2;
  const {sin, cos, tan, atan, acos} = Math;
  const eq = y*sin(2*l) - 2*e*sin(m) + 4*e*y*sin(m)*cos(2*l) -
    0.5*y*y*sin(4*l) - 1.25*e*e*sin(2*m);
  const noon = 720 + 4 * (0.12755 - eq/rad);
  const phi = 51.5073 * rad, dec = new SolarCoordinates(jd).declination * rad;
  const arc = (alt: number) => 4 * acos((sin(alt) - sin(phi)*sin(dec))/(cos(phi)*cos(dec))) / rad;
  const horizon = arc(-50/60 * rad);
  const shadow = atan(1 / ((hanafi ? 2 : 1) + tan(phi-dec)));
  return { sunrise: Math.round(noon-horizon)-3, dhuhr: Math.round(noon)+5,
    asr: Math.round(noon+arc(shadow))+2, maghrib: Math.round(noon+horizon)+3 };
}
