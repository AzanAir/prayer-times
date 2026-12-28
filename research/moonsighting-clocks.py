"""Generate independent civil clocks without reading a provider timetable."""
import datetime as dt
import json
from zoneinfo import ZoneInfo
import math
import ephem

assert ephem.__version__ == '4.2.1'
output = {}
for zone, year, lat, lon in [
    ('Australia/Sydney', 2026, -33.8688, 151.2093),
    ('Pacific/Auckland', 2027, -36.849193, 174.764111)
]:
    local = ZoneInfo(zone)
    observer = ephem.Observer()
    observer.pressure = 0
    observer.lat, observer.lon = str(lat), str(lon)
    observer.horizon = -math.radians(50/60)
    rows = {}
    for i in range(365):
        day = dt.datetime(year, 1, 1, tzinfo=local) + dt.timedelta(days=i)
        start = ephem.Date(day.astimezone(dt.timezone.utc).replace(tzinfo=None))
        def reading(value):
            event = value.datetime().replace(tzinfo=dt.timezone.utc).astimezone(local)
            assert event.date() == day.date()
            return event.hour*60 + event.minute + (event.second + event.microsecond/1e6)/60
        sun = ephem.Sun()
        rows[day.date().isoformat()] = [
            int((day + dt.timedelta(hours=12)).utcoffset().total_seconds()/60),
            reading(observer.next_rising(sun, start=start, use_center=True)),
            reading(observer.next_transit(sun, start=start)) + 5,
            reading(observer.next_setting(sun, start=start, use_center=True)) + 3,
        ]
    output[zone] = rows
print(json.dumps(output))
