"""Airless apparent solar centre at the declared ISD point, in local minutes."""
import datetime as dt
import hashlib
import sys
from pathlib import Path
from zoneinfo import ZoneInfo
import ephem
import numpy as np
from skyfield.api import load, load_file, wgs84

kernel = Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest() == "a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph = load_file(str(kernel))
ts = load.timescale(builtin=True)
zone = ZoneInfo("America/New_York")
lat, lon = 39.6155, -75.7044
observer = eph["earth"] + wgs84.latlon(lat, lon)
o = ephem.Observer()
o.lat, o.lon, o.pressure = str(lat), str(lon), 0
dates = [dt.date(2026,1,1) + dt.timedelta(days=i) for i in range(365)]
start = ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))

def altitude(minutes):
    return observer.at(start + minutes / 1440).observe(eph["sun"]).apparent().altaz()[0].degrees

for angle in (-15, -50/60):
    lo, hi = np.full(365,360.), np.full(365,840.)
    assert np.all(altitude(lo)<angle) and np.all(altitude(hi)>angle)
    for _ in range(25):
        mid = (lo + hi) / 2
        before = altitude(mid) < angle
        lo, hi = np.where(before,mid,lo), np.where(before,hi,mid)
    o.horizon = str(angle)
    for date, jpl in zip(dates,(lo+hi)/2):
        utc = ephem.Date(date.timetuple()[:3])
        py = (o.next_rising(ephem.Sun(), start=utc, use_center=True)-utc)*1440
        assert abs(py-jpl)*60 < 1
        instant = dt.datetime.combine(date,dt.time(),dt.timezone.utc)+dt.timedelta(minutes=float(jpl))
        local = instant.astimezone(zone)
        assert local.date()==date
        offset = local.utcoffset().total_seconds()/60
        print(date,"fajr" if angle==-15 else "sunrise",round(float(jpl)+offset,7),round(py+offset,7),sep=",")
