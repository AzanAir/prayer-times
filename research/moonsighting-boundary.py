"""Airless PyEphem controls for the same three points, with no twilight rule."""
import datetime as dt
import json
import math
from pathlib import Path
import ephem

assert ephem.__version__ == '4.2.1'
points = [54.989692, 55, 55.01]
sun = ephem.Sun()
observers = []
for latitude in points:
    observer = ephem.Observer()
    observer.pressure = 0
    observer.lat, observer.lon = str(latitude), '-1.627914'
    observer.horizon = -math.radians(50/60)
    observers.append(observer)
rows = []
for year in range(2026, 2029):
    days = (dt.date(year+1, 1, 1)-dt.date(year, 1, 1)).days
    for event in ('rising', 'setting'):
        delta = [[], []]
        for j in range(days):
            start = ephem.Date(dt.datetime(year, 1, 1)+dt.timedelta(days=j))
            times = [getattr(o, 'next_'+event)(sun, start=start, use_center=True) for o in observers]
            assert all(start < value < start+1 for value in times)
            for k in (0,1):
                delta[k].append(abs(times[k+1]-times[k])*86400)
        rows.append(dict(year=year,event=event,days=days,
                         maxSeconds=[math.ceil(max(v)) for v in delta]))
target = Path(__file__).resolve().parents[1]/'site/calendar/review/moonsighting-boundary-solar.json'
target.write_text(json.dumps(rows,indent=2)+'\n')
