// Independent implementation of the daily solar model proposed in
// https://github.com/batoulapps/adhan-js/issues/244. Not an authority calendar.
const deg = Math.PI / 180;
export function turkeyMinutes(day, lat, lon) {
  const elapsed = day - 10957.5; // Days since 2000-01-01 at noon UTC.
  const anomaly = deg * (357.529 + elapsed * 0.98560028);
  const mean = 280.459 + elapsed * 0.98564736;
  const solar =
    deg * (mean + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly));
  const tilt = deg * (23.439 - 0.00000036 * elapsed);
  const delta = Math.asin(Math.sin(tilt) * Math.sin(solar));
  const asc =
    Math.atan2(Math.sin(solar) * Math.cos(tilt), Math.cos(solar)) / deg;
  const residual = mean - asc;
  const transit = 720 - 4 * (lon + residual - 360 * Math.round(residual / 360));
  const phi = lat * deg;
  const minutes = (alt) =>
    (4 *
      Math.acos(
        (Math.sin(alt) - Math.sin(phi) * Math.sin(delta)) /
          (Math.cos(phi) * Math.cos(delta)),
      )) /
    deg;
  const shadow = Math.atan(1 / (1 + Math.tan(Math.abs(phi - delta))));
  const horizon = minutes(-0.833 * deg);
  return [
    -minutes(-18 * deg),
    -horizon - 7,
    5,
    minutes(shadow) + 4,
    horizon + 7,
    minutes(-17 * deg),
  ].map((m) => Math.round(transit + m) + day * 1440);
}
