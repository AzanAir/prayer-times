/** Minutes east of UTC at the supplied Unix minute. */
export type OffsetResolver = (utcMinute: number) => number;

// IANA 2026b–e permanent offsets. Probe the host first so that later
// tzdb revisions remain authoritative. Dates below are UTC minutes.
const permanentOffsets = new Map<string, number>([
  ["America/Vancouver", -420],
  ["America/Edmonton", -360],
  ["America/Inuvik", -360],
  ["America/Winnipeg", -300],
  ["Africa/Casablanca", 0],
  ["Africa/El_Aaiun", 0],
]);

export function offsetResolver(zone: string | OffsetResolver): OffsetResolver {
  if (typeof zone === "function") return zone;
  if (typeof zone !== "string" || !zone.trim()) throw new RangeError("Missing time zone");
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone, calendar: "gregory", numberingSystem: "latn",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  // IANA 2026f: Cuba skipped the November 2026 fallback. Older Intl
  // releases still apply UTC-5 until the former March transition.
  const name = format.resolvedOptions().timeZone;
  const cuba = name === "America/Havana";
  const start = Date.UTC(2026, 10, 1, 5) / 60000;
  const end = Date.UTC(2027, 2, 14, 5) / 60000;
  const hostOffset: OffsetResolver = (utc) => {
    const parts = Object.fromEntries(format.formatToParts(utc * 60000)
      .map(({ type, value }) => [type, Number(value)]));
    return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) / 60000 - utc;
  };
  const expected = permanentOffsets.get(name);
  if (expected !== undefined && hostOffset(Date.UTC(2026, 11, 1) / 60000) !== expected) {
    // At the cancelled Canadian fallbacks, 02:00 was still summer time.
    const transition = expected === 0 ? Date.UTC(2026, 8, 20, 1) / 60000
      : Date.UTC(2026, 10, 1, 2) / 60000 - expected;
    return utc => utc >= transition ? expected : hostOffset(utc);
  }
  if (!cuba) return hostOffset;
  return utc => {
    const offset = hostOffset(utc);
    return utc >= start && utc < end && offset === -300 ? -240 : offset;
  };
}
