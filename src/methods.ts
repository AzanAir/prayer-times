type Policy = {
  fajr: number;
  isha?: number;
  afterSunset?: number;
  maghribAngle?: number;
  maghribDelay?: number;
  noonDelay?: number;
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
  "dubai": { fajr: 18.2, isha: 18.2, noonDelay: 3, maghribDelay: 3 },
  "jakim": { fajr: 20, isha: 18 },
  "tunisia": { fajr: 18, isha: 18 },
  "algeria": { fajr: 18, isha: 17 },
  "kemenag": { fajr: 20, isha: 18 },
  "morocco": { fajr: 19, isha: 17, noonDelay: 5, maghribDelay: 5 },
  // Portugal's 77 minutes start at Maghrib, three minutes after sunset.
  "portugal": { fajr: 18, afterSunset: 80, noonDelay: 5, maghribDelay: 3 },
  "jordan": { fajr: 18, isha: 18, maghribDelay: 5 },
} satisfies Record<string, Policy>;

export type Method = keyof typeof policies;
export const methods = Object.freeze(Object.keys(policies) as Method[]);

export function policyFor(method: Method): Policy {
  if (!Object.hasOwn(policies, method)) throw new RangeError("Unknown calculation method");
  return policies[method];
}

export function isMethod(value: string): value is Method {
  return Object.hasOwn(policies, value);
}
