"""Independent 15-degree centre crossing, UTC minutes. PyEphem 4.2.1."""
import datetime
import ephem

site = ephem.Observer()
site.lat = '44.28452'
site.lon = '-76.54206'
site.pressure = 0
site.horizon = '-15'
date = datetime.date(2024, 1, 1)
while date.year < 2027:
    start = ephem.Date(date.timetuple()[:3])
    dawn = site.next_rising(ephem.Sun(), start=start, use_center=True)
    print(date, round((dawn-start)*1440, 6), sep=',')
    date += datetime.timedelta(days=1)
