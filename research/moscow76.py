"""Cross-check autumn and winter using Skyfield and a local DE421 file."""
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
observer = eph["earth"] + wgs84.latlon(55.741469, 37.615561)
ts = load.timescale(builtin=True)
series = sys.argv[2] if len(sys.argv)>2 else "76"
assert series in ("76","77")
dates = [dt.date(year,10,1)+dt.timedelta(days=i) for year in (2023,2024) for i in range(61)]
if series == "77":
    dates = [dt.date(y,m,1)+dt.timedelta(days=i) for y,m in [(2023,1)]+[(yr,12) for yr in range(2023,2027)] for i in range(31)]
start = ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))

def sun(minutes):
    return observer.at(start+minutes/1440).observe(eph["sun"]).apparent()

def height(minutes):
    return sun(minutes).altaz()[0].degrees

def solve(fn, left, right):
    low, high = np.full(len(dates),float(left)), np.full(len(dates),float(right))
    assert np.all(fn(low)<0) and np.all(fn(high)>0)
    for _ in range(25):
        mid = (low+high)/2
        before = fn(mid)<0
        low, high = np.where(before,mid,low), np.where(before,high,mid)
    return (low+high)/2

transit = solve(lambda t:sun(t).hadec()[0].hours,480,660)
shadow = np.degrees(np.arctan(1/(1+1/np.tan(np.radians(height(transit))))))
# Use geometric solar centre and fixed thresholds. No weather correction.
values = [solve(lambda t:height(t)+18,0,500),
          solve(lambda t:height(t)+50/60,0,500)-5,
          transit+5,
          solve(lambda t:shadow-height(t),600,940),
          solve(lambda t:-50/60-height(t),600,1050)+5,
          solve(lambda t:-15-height(t),600,1150)]
root = Path("test-data/private/swarm/moscow"+series)
(root/"jpl.json").write_text(json.dumps({str(d):list(v) for d,v in zip(dates,np.stack(values,axis=1)+180)}))
