// Necessary conditions for reproducing every printed minute using only
// one fixed pair of coordinates and the original #244 implementation.
import { solar, midnightDepth } from "./calibration.mjs";

export function coordinateBounds(rows) {
  // 4 * east longitude is subtracted from all unrounded predictions.
  // Include both endpoints to make the impossibility test conservative.
  const shifts = rows.map(
    ({ day, observed }) => solar(day, 40, 0, "TR")[2] - observed[2],
  );
  const low = Math.max(...shifts) - 0.5;
  const high = Math.min(...shifts) + 0.5;
  const noonSpan = low - high + 1;
  if (low > high) return { noonSpan, conflict: "longitude" };

  let lower = 35.5,
    upper = 42.5;
  for (const { day, observed } of rows) {
    // With nonnegative solar declination, each negative-altitude hour
    // angle grows with northern latitude. All four events below exist
    // throughout the Türkiye experiment's latitude range.
    if (midnightDepth(day, 0) > 90) continue;
    for (const k of [0, 1, 4, 5]) {
      const sign = k < 2 ? -1 : 1;
      const event = (lat) => sign * solar(day, lat, 0, "TR")[k];
      const min = sign * observed[k] + Math.min(sign * low, sign * high) - 0.5;
      const max = sign * observed[k] + Math.max(sign * low, sign * high) + 0.5;
      if (event(42.5) < min || event(35.5) > max)
        return { noonSpan, conflict: "latitude" };
      function inverse(bound, side) {
        let a = 35.5,
          b = 42.5;
        for (let i = 0; i < 36; i++) {
          const mid = (a + b) / 2;
          if (event(mid) < bound) a = mid;
          else b = mid;
        }
        return side === "lower" ? a : b;
      }
      lower = Math.max(lower, inverse(min, "lower"));
      upper = Math.min(upper, inverse(max, "upper"));
    }
  }
  return {
    noonSpan,
    lower,
    upper,
    conflict: lower > upper ? "latitude" : null,
  };
}
