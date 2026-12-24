// Research only. Run after npm run build. The reference solar equations and
// default transition below mirror src/turkey.ts. Compare the disabled trial
// against the built engine before testing alternatives. No calendar input.
// Angles and coefficients are hypotheses fitted to 2027, not official rules.
const ramp = x => Math.max(0, Math.min(1, x));
const blend = (a,b,t) => a + (b-a)*t;
import A from "../dist/vendor/adhan/Astronomical.js";
const deg = Math.PI / 180;
const dayMs = 86_400_000;

export function solar(day, lat, lon, ishaAngle) {
    const T = (day - 10957.5) / 36525;
    const mean = A.meanSolarLongitude(T);
    const longitude = deg * (mean + A.solarEquationOfTheCenter(T, A.meanSolarAnomaly(T)));
    const tilt = deg * A.apparentObliquityOfTheEcliptic(T, A.meanObliquityOfTheEcliptic(T));
    const delta = Math.asin(Math.sin(tilt) * Math.sin(longitude));
    const asc = Math.atan2(Math.sin(longitude) * Math.cos(tilt), Math.cos(longitude)) / deg;
    const residual = mean - asc;
    const transit = 720 - 4 * (lon + residual - 360 * Math.round(residual / 360));
    const phi = lat * deg;
    const minutes = (alt) => (4 *
        Math.acos((Math.sin(alt) - Math.sin(phi) * Math.sin(delta)) /
            (Math.cos(phi) * Math.cos(delta)))) /
        deg;
    const shadow = Math.atan(1 / (1 + Math.tan(Math.abs(phi - delta))));
    const horizon = minutes(-0.833 * deg);
    // Keep the UTC clock relative to this day. Negative values are valid.
    return {
        depth: 90 - lat - delta / deg,
        times: [
            -minutes(-18 * deg),
            -horizon - 7,
            5,
            minutes(shadow) + 4,
            horizon + 7,
            minutes(-ishaAngle * deg),
        ].map((m) => transit + m),
    };
}
export function trialYear(year, lat, lon, {early=false, variable=false, symmetric=false}={}) {
    const start = Date.UTC(year, 0, 1) / dayMs;
    const days = Date.UTC(year + 1, 0, 1) / dayMs - start;
    const raw = Array.from({ length: days }, (_, i) => solar(start + i, lat, lon, 16));
    const rows = raw.map((r) => r.times.slice());
    const peak = raw.reduce((k, row, i) => row.depth < raw[k].depth ? i : k, 0);
    const depth = raw[peak].depth;
    const shallow = early && depth >= 18 && depth < 20;
    const first = shallow ? peak : rows.findIndex((row) => !Number.isFinite(row[0]));
    if (first < 0)
        return { start, lat, lon, rows };
    let last = first;
    while (last + 1 < days && !Number.isFinite(rows[last + 1][0]))
        last++;
    // This rule needs a physical horizon. Preserve normal winter days for
    // polar locations but leave unsupported summer dates unresolved.
    if (rows.some((row) => !Number.isFinite(row[1])))
        return { start, lat, lon, rows };
    const longest = rows[peak][4] - rows[peak][1];
    const capped = symmetric && longest > 19 * 60;
    const noon = rows[peak][2];
    const floor = capped ? noon - 570 : Math.max(...rows.map(row => row[4])) - 1140;
    // Approach the short astronomical twilight regime continuously.
    const shortNight = variable ? blend(88, 94, ramp(depth - 16)) : 88;
    const denominator = shallow ? blend(shortNight, 78, ramp((depth - 18) / 0.75))
        : capped ? blend(88, 90, ramp((longest - 1140) / 5)) : shortNight;
    for (let i = first; i <= last; i++) {
        const row = rows[i];
        row[1] = Math.max(row[1], floor);
        if (capped) row[4] = Math.min(row[4], noon + 570);
        const night = 1440 + row[1] - row[4];
        row[0] = row[1] - (night * 18) / denominator;
        const duskD = capped ? blend(88, 90, ramp((longest - 1140) / 30)) : denominator;
        row[5] = row[4] + (night * 16) / duskD;
    }
    // Blend from the proportional rule to the astronomical clock at a
    // fractional day. Dawn and dusk have separate spring and autumn limits.
    function transition(slot, sign, threshold) {
        const edge = sign < 0 ? first : last;
        let end = edge;
        while (raw[end] && raw[end].depth < threshold)
            end += sign;
        if (!raw[end] || end === edge)
            throw new RangeError("local_prayer_unresolved");
        const a = raw[end - sign], b = raw[end];
        const mix = (threshold - a.depth) / (b.depth - a.depth);
        const value = a.times[slot] * (1 - mix) + b.times[slot] * mix;
        const outer = end - sign + mix * sign;
        for (let i = edge + sign; i !== end; i += sign) {
            const t = (i - edge) / (outer - edge);
            rows[i][slot] = rows[edge][slot] * (1 - t) + value * t;
        }
    }
    const north = lat - 52;
    if (shallow) {
        const weight = ramp((depth - 18) / 0.75);
        transition(0, -1, blend(26.75 - 0.15 * north, 26.5, weight));
        transition(0, 1, blend(27.5 - 0.07 * north, 25.5, weight));
        transition(5, -1, blend(26, 24.5, weight));
        transition(5, 1, blend(25.75 - 0.1 * north, 25.75, weight));
        // Fade back to astronomical times at the southern edge.
        if (depth > 19) rows.forEach((row,i) => {
            for (const slot of [0,5])
                row[slot] = blend(row[slot], raw[i].times[slot], depth - 19);
        });
        return {start,lat,lon,rows};
    }
    transition(0, -1, 26.75 - 0.15 * north);
    transition(0, 1, 27.5 - 0.07 * north);
    transition(5, -1, 26);
    transition(5, 1, 25.75 - 0.1 * north);
    return { start, lat, lon, rows };
}

// Research only. Select the profile once per point and year. Country angle
// and Türkiye-specific rounding stay under control of the regular engine.
export function minimumNightDepth(year, latitude) {
  const first = Date.UTC(year, 0, 1) / dayMs;
  const end = Date.UTC(year + 1, 0, 1) / dayMs;
  let min = Infinity;
  for (let day = first; day < end; day++) {
    min = Math.min(min, solar(day, latitude, 0, 16).depth);
  }
  return min;
}
