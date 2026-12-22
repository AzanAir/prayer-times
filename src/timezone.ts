/** Minutes east of UTC at the supplied Unix minute. */
export type OffsetResolver = (utcMinute: number) => number;

export function offsetResolver(zone: string | OffsetResolver): OffsetResolver {
  if (typeof zone === "function") return zone;
  if (typeof zone !== "string" || !zone.trim()) throw new RangeError("Missing time zone");
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone, calendar: "gregory", numberingSystem: "latn",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  return (utc) => {
    const parts = Object.fromEntries(format.formatToParts(utc * 60000)
      .map(({ type, value }) => [type, Number(value)]));
    return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) / 60000 - utc;
  };
}
