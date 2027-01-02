import type { PrayerOptions } from "./index.js";
type Policy = {
  fajr: number;
  isha?: number;
  afterSunset?: number;
  maghribAngle?: number;
  fajrAdjustment?: number;
  asrDelay?: number;
  sunriseAdjustment?: number;
  maghribDelay?: number;
  noonDelay?: number;
  directionalRounding?: boolean;
  ikhtiyat?: number;
};

// Angles in degrees, delays in minutes. Preserve existing profile conventions
// independently of the library's preset-specific rounding and adjustments.
const policies = {
  "mwl": { fajr: 18, isha: 17 },
  "isna": { fajr: 15, isha: 15 },
  "egypt": { fajr: 19.5, isha: 17.5 },
  "umm-al-qura": { fajr: 18.5, afterSunset: 90 },
  "karachi": { fajr: 18, isha: 18 },
  "tehran": { fajr: 17.7, isha: 14, maghribAngle: 4.5 },
  "gulf": { fajr: 19.5, afterSunset: 90 },
  "kuwait": { fajr: 18, isha: 17.5 },
  "qatar": { fajr: 18, afterSunset: 90 },
  "singapore": { fajr: 20, isha: 18 },
  "france": { fajr: 12, isha: 12 },
  "russia": { fajr: 16, isha: 15 },
  "moonsighting": { fajr: 18, isha: 18 },
  "dubai": { fajr: 18.2, isha: 18.2, sunriseAdjustment: -3, noonDelay: 3, maghribDelay: 3 },
  "jakim": { fajr: 18, isha: 18, directionalRounding: true, noonDelay: 1 },
  "tunisia": { fajr: 18, isha: 18 },
  "algeria": { fajr: 18, isha: 17 },
  "kemenag": { fajr: 20, isha: 18, directionalRounding: true, ikhtiyat: 2 },
  "morocco": { fajr: 19, isha: 17, sunriseAdjustment: -2, noonDelay: 5, maghribDelay: 5 },
  // Portugal's 77 minutes start at Maghrib, three minutes after sunset.
  "portugal": { fajr: 18, afterSunset: 80, noonDelay: 5, maghribDelay: 3 },
  "jordan": { fajr: 18, isha: 18, maghribDelay: 5 },
} satisfies Record<string, Policy>;

export type Method = keyof typeof policies;
export const methods = Object.freeze(Object.keys(policies) as Method[]);

export function policyFor(method: Method, options: Pick<PrayerOptions, "jakimRegion" | "moonsightingProfile" | "regionalProfile" | "singaporeProfile"> & Partial<Pick<PrayerOptions, "timezone" | "countryCode">> = {}): Policy {
  const { jakimRegion: region, moonsightingProfile, regionalProfile, singaporeProfile } = options;
  // 93 minutes from astronomical sunset keeps Isha 90 minutes after adjusted Maghrib.
  if (method === "qatar" && regionalProfile === "doha-evening") {
    return { ...policies.qatar, maghribDelay: 3, afterSunset: 93 };
  }
  if (method === "qatar" && regionalProfile === "doha") {
    return { ...policies.qatar, fajrAdjustment: -1, noonDelay: 1, asrDelay: 1, maghribDelay: 3, afterSunset: 93 };
  }
  if (!Object.hasOwn(policies, method)) throw new RangeError("Unknown calculation method");
  if (method === "singapore" && singaporeProfile) {
    return { ...policies.singapore, noonDelay: 1, maghribDelay: singaporeProfile === "upward-iftar" ? 1 : 0 };
  }
  // Algeria's published precaution is relative to sea-level sunset.
  // Leave foreign clocks and custom offset resolvers alone unless requested.
  if (method === "algeria") {
    const local = options.timezone === "Africa/Algiers" &&
      (options.countryCode === undefined || (typeof options.countryCode === "string" && options.countryCode.toUpperCase() === "DZ"));
    if (regionalProfile === "algeria-3" || (regionalProfile === undefined && local))
      return { ...policies.algeria, maghribDelay: 3 };
  }
  // Tunisian Astronomical Society yearbook, §5. INM publishes the
  // solar events separately. The margins apply once, independently of Asr.
  if (method === "tunisia") {
    const local = options.timezone === "Africa/Tunis" &&
      (options.countryCode === undefined || (typeof options.countryCode === "string" && options.countryCode.toUpperCase() === "TN"));
    if (regionalProfile === "tunis" || (regionalProfile === undefined && local))
      return { ...policies.tunisia, noonDelay: 7, maghribDelay: 2 };
  }
  if (method === "tunisia" && regionalProfile === "tunisia-2") return { ...policies.tunisia, maghribDelay: 2 };
  if (method === "jakim" && region === "kelantan") return { ...policies.jakim, isha: 17 };
  if (method === "moonsighting" && (moonsightingProfile === "general-standard" || moonsightingProfile === "white-standard" ||
      moonsightingProfile === "red-hanafi" || moonsightingProfile === "red-hanafi-local-asr" ||
      moonsightingProfile === "method-0" || moonsightingProfile === "method-1" ||
      moonsightingProfile === "method-2" || moonsightingProfile === "method-2-previous-night" || moonsightingProfile === "method-2-local-asr")) {
    return { ...policies.moonsighting, noonDelay: 5, maghribDelay: 3 };
  }
  return policies[method];
}

export function isMethod(value: string): value is Method {
  return Object.hasOwn(policies, value);
}
