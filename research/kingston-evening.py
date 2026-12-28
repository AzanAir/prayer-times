"""Independent, pressure-free solar crossings at the Kingston research point."""
import datetime as dt
import ephem

assert ephem.__version__ == '4.2.1'
site = ephem.Observer()
site.lat, site.lon, site.pressure, site.horizon = '44.28452', '-76.54206', 0, '-15'
sun = ephem.Sun()
for i in range(365):
    day = dt.date(2026, 1, 1) + dt.timedelta(days=i)
    start = ephem.Date(day.timetuple()[:3])
    transit = site.next_transit(sun, start=start)
    dawn = site.previous_rising(sun, start=transit, use_center=True)
    dusk = site.next_setting(sun, start=transit, use_center=True)
    assert start < dawn < transit < dusk < transit + .5
    print(day, *(round((t-start)*1440, 7) for t in (dawn, transit, dusk)), sep=',')
