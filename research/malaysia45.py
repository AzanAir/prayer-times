"""Recompute the Labuan 2018 trial independently without reading the timetable."""
import datetime as dt
import json
import math
from pathlib import Path
import ephem

assert ephem.__version__ == '4.2.1'
points = json.loads(Path("site/calendar/review/zones.json").read_text())["WLY02"]["points"]
series = []
for latitude, longitude in points:
    o = ephem.Observer()
    o.lat, o.lon, o.pressure = str(latitude), str(longitude), 0
    sun = ephem.Sun()
    rows = []
    for i in range(365):
        start = ephem.Date(dt.datetime(2018, 1, 1) + dt.timedelta(days=i, hours=-8))
        noon = o.next_transit(sun, start=start)
        sun.compute(noon)
        asr = math.degrees(math.atan(1 / (1 + math.tan(abs(math.radians(latitude)-sun.dec)))))
        row = []
        for j, angle in enumerate([-20, -50/60, 0, asr, -50/60, -18]):
            if j == 2:
                row.append(math.ceil((noon - start)*1440 + 1))
                continue
            o.horizon = str(angle)
            t = o.next_rising if j < 2 else o.next_setting
            minute = (t(sun, start=start, use_center=True) - start)*1440
            row.append(math.floor(minute) if j == 1 else math.ceil(minute))
        rows.append(row)
    series.append(rows)
clocks = [[(min if j == 1 else max)(vals) for j, vals in enumerate(zip(*pair))]
          for pair in zip(*series)]
Path("test-data/private/swarm/malaysia45/ephem.json").write_text(json.dumps(clocks))
