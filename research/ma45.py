"""Fit Moroccan horizons from observed altitude with a separate ephemeris."""
import datetime as dt
import json
import math
import sys
import ephem

assert ephem.__version__ == '4.2.1'
stations = json.load(sys.stdin)
results = {}
for station in stations:
    observer = ephem.Observer()
    observer.pressure = 0
    observer.lat = str(station['latitude'])
    observer.lon = str(station['longitude'])
    sun = ephem.Sun()
    origins = []
    for row in station['rows']:
        origins.append(dt.datetime.fromisoformat(row['date']))
    assert len(origins) == 92
    events = results[station['name']] = []
    for index, margin in [(1,-1), (4,1.8)]:
        def clock(i):
            hour, minute = map(int, station['rows'][i]['times'][index].split(':'))
            return hour * 60 + minute

        angles = []
        for i in range(7):
            observer.date = origins[i] + dt.timedelta(minutes=clock(i) - margin)
            sun.compute(observer)
            angles.append(min(max(-math.degrees(sun.alt) - 50 / 60, 0), 3))
        observer.horizon = str(-50 / 60 - sum(angles) / 7)
        cross = observer.next_rising if index == 1 else observer.next_setting
        hits = [0] * 4
        for i in range(7, len(origins)):
            moment = cross(sun, start=ephem.Date(origins[i]), use_center=True).datetime()
            assert moment.date() == origins[i].date()
            estimate = math.floor((moment - origins[i]).total_seconds() / 60 + margin + .5)
            for k in range(4):
                hits[k] += int(abs(estimate - clock(i)) <= k)
        events.append(hits)
json.dump(results,sys.stdout)
