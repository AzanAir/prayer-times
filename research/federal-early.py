"""Independent WLY01 calculations. No timetable readings enter the solver."""
import calendar
import datetime as dt
import json
import math
from pathlib import Path
import sys
import ephem
import numpy as np
from skyfield.api import load, load_file, wgs84

eph = load_file(sys.argv[1])
ts = load.timescale(builtin=True)
assert ephem.__version__ == '4.2.1'
points = json.loads(Path("site/calendar/review/zones.json").read_text())["WLY01"]["points"]
assert len(points) == 2
out = {}
for year in range(2014, 2018):
    n = 365 + calendar.isleap(year)
    dates = [dt.date(year,1,1) + dt.timedelta(days=i) for i in range(n)]
    base = ts.utc(year,1,np.arange(1,n+1))
    dawn, events = [], []
    for lat, lon in points[:1 if year < 2016 else 2]:
        observer = eph['earth'] + wgs84.latlon(lat, lon)
        lo, hi = np.full(n,270.), np.full(n,420.)
        for _ in range(23):
            mid = (lo + hi)/2
            alt = observer.at(base+(mid-480)/1440).observe(eph['sun']).apparent().altaz()[0].degrees
            lo, hi = np.where(alt < -20, mid, lo), np.where(alt < -20, hi, mid)
        assert np.max(abs(alt+20)) < .00002
        dawn.append(hi)
        o = ephem.Observer()
        o.lat, o.lon, o.pressure = str(lat), str(lon), 0
        sun = ephem.Sun()
        rows = []
        for d in dates:
            start = ephem.Date(dt.datetime.combine(d,dt.time()) - dt.timedelta(hours=8))
            noon = o.next_transit(sun,start=start)
            sun.compute(noon)
            asr = math.degrees(math.atan(1/(1+math.tan(abs(math.radians(lat)-sun.dec)))))
            row = []
            for i,h in enumerate([-20,-50/60,0,asr,-50/60,-18]):
                if i == 2:
                    row.append((noon-start)*1440+1)
                    continue
                o.horizon = str(h)
                t = (o.next_rising if i<2 else o.next_setting)(sun,start=start,use_center=True)
                row.append((t-start)*1440)
            rows.append(row)
        events.append(rows)
    raw = np.max(events,axis=0)
    raw[:,1] = np.min(events,axis=0)[:,1]
    jpl = np.max(dawn,axis=0)
    seconds = float(np.max(abs(jpl-raw[:,0]))*60)
    assert seconds < 1
    clocks = np.ceil(raw)
    clocks[:,1] = np.floor(raw[:,1])
    out[year] = dict(seconds=seconds, clocks=clocks.astype(int).tolist(), jpl=np.ceil(jpl).astype(int).tolist())
Path("test-data/private/swarm/jakim42/solar.json").write_text(json.dumps(out))
