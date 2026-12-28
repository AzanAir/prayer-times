"""Offline cross-check. Skyfield 1.55, skyfield-data 7.0.0, JPL DE421."""
import datetime as dt
import hashlib
from pathlib import Path
import sys
import numpy as np
from skyfield.api import load, load_file, wgs84

assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest() == 'a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph = load_file(sys.argv[1])
observer = eph['earth'] + wgs84.latlon(44.28452, -76.54206)
ts = load.timescale(builtin=True)
dates = ([dt.date(2022, 1, 1) + dt.timedelta(days=i) for i in range(365)]
         if sys.argv[2:] == ["--control-2022"] else
         [dt.date(2024, 1, 1) + dt.timedelta(days=i) for i in range(1096)])
start = ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))

def altitude(minutes):
    t = start + minutes / 1440
    return observer.at(t).observe(eph['sun']).apparent().altaz()[0].degrees

# UTC 06:00–13:00 brackets the morning centre crossing year-round.
lo, hi = np.full(len(dates),360.), np.full(len(dates),780.)
assert np.all(altitude(lo) < -15) and np.all(altitude(hi) > -15)
for _ in range(30):
    mid = (lo + hi) / 2
    before = altitude(mid) < -15
    lo, hi = np.where(before,mid,lo), np.where(before,hi,mid)
for date, value in zip(dates,(lo+hi)/2):
    print(date,round(float(value),6),sep=',')
