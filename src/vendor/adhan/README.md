Based on batoulapps/adhan-js commit 42f9e64c00b32866485fad369bb74edf4e03674b
(PR 243, including c780553). MIT license retained here and in the distribution.
DateUtils, SolarTime, PrayerTimesCalculation and PolarCircleResolution use UTC
calendar accessors for the input date. Preserve this adaptation when rebasing.
PrayerTimes and PrayerTimesCalculation also propagate substitution flags.
