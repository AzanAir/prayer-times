import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const start = Date.UTC(2027, 0, 1) / 86400000;
export function observations(city, folder) {
  const html = readFileSync(join(folder, city.id + ".html"), "utf8");
  const title = city.city === "London" ? "Londra" : city.city;
  assert(
    html
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .includes(`<title>${title} Prayer Times`),
  );
  const cells = [...html.matchAll(/<td>([^<]+)<\/td>/g)].map((m) =>
    m[1].trim(),
  );
  const clock = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: city.timezone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const data = new Map();
  for (let i = 0; i < cells.length; i += 8) {
    const [date, , ...times] = cells.slice(i, i + 8);
    if (!date.endsWith(".2027")) continue;
    const day = Date.parse(date.split(".").reverse().join("-")) / 86400000;
    assert.equal(times.length, 6);
    assert(times.every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)));
    const offset = clock(fmt.format((day + 0.5) * 86400000)) - 720;
    const observed = times.map((t) => clock(t) - offset);
    if (data.has(day)) assert.deepEqual(observed, data.get(day));
    data.set(day, observed);
  }
  return Array.from({ length: 365 }, (_, i) => {
    const day = start + i;
    assert(data.has(day));
    return { day, observed: data.get(day) };
  });
}
