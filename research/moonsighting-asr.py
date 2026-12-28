"""Private control CSV. Extrapolation is a diagnostic only, never a prayer time."""
import datetime as dt
import json
import math
import sys
import ephem

assert ephem.__version__ == '4.2.1'
observer = ephem.Observer()
observer.pressure = 0
sun = ephem.Sun()
with open(sys.argv[1]) as source:
    sites = {r['id']: (r['lat'], r['lon']) for r in map(json.loads, source)}
assert len(sites) == 21
for site, (lat, lon) in sites.items():
    observer.lat, observer.lon = str(lat), str(lon)
    for year in ([2025, 2026, 2027, 2028] if site in ('MQ97H', 'RXJ9F') else [2027]):
        date = dt.date(year, 1, 1)
        while date.year == year:
            start = ephem.Date(date.isoformat().replace('-', '/'))
            transit = observer.next_transit(sun, start=start-lon/360)
            observer.date = transit
            sun.compute(observer)
            h, dec = float(sun.alt), float(sun.dec)
            angle = math.atan(math.sin(h)/(math.cos(h)+math.sin(h)))
            a = math.radians(lat)
            cosine = (math.sin(angle)-math.sin(a)*math.sin(dec))/(math.cos(a)*math.cos(dec))
            assert -1 <= cosine <= 1
            fixed = 1440*(transit-start) + 4*math.degrees(math.acos(cosine))
            moving = ''
            if math.degrees(angle) > 16/60:
                observer.horizon = angle
                try:
                    crossing = observer.next_setting(sun, start=transit, use_center=True)
                    if 0 < crossing-transit < 0.51:
                        moving = (crossing-start)*1440
                except (ephem.AlwaysUpError, ephem.NeverUpError):
                    pass
            print(site, date, h, fixed, moving, sep=',')
            date += dt.timedelta(days=1)
