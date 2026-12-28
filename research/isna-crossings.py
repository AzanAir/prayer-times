"""UTC minutes of geometric 15° dawn and one-shadow Asr at two mosques."""
import datetime
import ephem
import math

assert ephem.__version__ == "4.2.1"
for city, lat, lon, end in [("NJ",40.03820,-74.24386,2027),("ON",44.28452,-76.54206,2026)]:
    o = ephem.Observer()
    o.lat, o.lon, o.pressure = str(lat), str(lon), 0
    sun = ephem.Sun()
    date = datetime.date(2025 if city=="NJ" else 2026,1,1)
    while date.year <= end:
        start = ephem.Date(date.timetuple()[:3])
        o.date = noon = o.next_transit(sun, start=start+.25)
        sun.compute(o)
        o.horizon = math.atan(1/(1+1/math.tan(sun.alt)))
        asr = o.next_setting(sun, start=noon, use_center=True)
        o.horizon = '-15'
        dawn = o.previous_rising(sun, start=noon, use_center=True)
        assert start < dawn < noon < asr < start+1
        print(city, date, round((dawn-start)*1440,6), round((asr-start)*1440,6), sep=',')
        date += datetime.timedelta(days=1)
