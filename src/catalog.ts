import type { PrayerEvents, PrayerOptions } from "./index.js";

type Point = Pick<PrayerOptions, "latitude" | "longitude" | "countryCode"> & { timezone: string };
export type CatalogLocation = Point & { id: string; countryCode: string };
export type CountryLookup = (latitude: number, longitude: number) => string | null;
export type CatalogOptions = Omit<PrayerOptions, keyof Point>;

/** Build a reusable ID index. Never substitute a nearby city's coordinates. */
export function catalogCalculator(
  calculate: (options: PrayerOptions) => PrayerEvents,
  locations: readonly CatalogLocation[],
  countryAt?: CountryLookup,
) {
  const index = new Map<string, Point>();
  for (const { id, latitude, longitude, timezone, countryCode } of locations) {
    if (typeof id !== "string" || !id || index.has(id)) throw new RangeError("Invalid or duplicate catalog ID");
    if (typeof countryCode !== "string" || !/^[A-Z]{2}$/.test(countryCode))
      throw new RangeError("Invalid catalog country code");
    index.set(id, { latitude, longitude, timezone, countryCode });
  }
  return (location: string | Point, options: CatalogOptions): PrayerEvents => {
    const point = typeof location === "string" ? index.get(location) : location;
    if (!point) throw new RangeError("Unknown catalog location");
    const { latitude, longitude, timezone } = point;
    let countryCode = point.countryCode;
    if (options.method === "diyanet-experimental" || options.method === "turkey-experimental") {
      countryCode ??= countryAt?.(latitude, longitude) ?? undefined;
      if (!countryCode) throw new RangeError("Missing Diyanet country code");
    }
    return calculate({ ...options, latitude, longitude, timezone, countryCode });
  };
}
