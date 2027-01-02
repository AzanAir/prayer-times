"""Offline solar transit check using the same fixed Doha catalog coordinates."""
import datetime as dt
import hashlib
import json
import sys
from pathlib import Path
import numpy as np
from skyfield.api import load_file, load, wgs84

kernel = Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest() == "a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph = load_file(str(kernel))
observer = eph["earth"] + wgs84.latlon(25.251557, 51.564826)
ts = load.timescale(builtin=True)
dates = [dt.date(2025,1,1)+dt.timedelta(days=i) for i in range(708)]
start = ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))
def angle(minutes):
    return observer.at(start+minutes/1440).observe(eph["sun"]).apparent().hadec()[0].hours
lo, hi = np.full(len(dates),460.), np.full(len(dates),570.)
assert np.all(angle(lo)<0) and np.all(angle(hi)>0)
for _ in range(25):
    mid = (lo+hi)/2
    before = angle(mid)<0
    lo, hi = np.where(before,mid,lo), np.where(before,hi,mid)
root = Path("test-data/private/swarm/doha79")
(root/"transit.json").write_text(json.dumps(dict(zip(map(str,dates),(lo+hi)/2+180))))
