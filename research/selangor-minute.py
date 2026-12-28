"""Estimate the first whole minute after both 18-degree dawn crossings in a district."""
import datetime as dt
import hashlib
import json
from pathlib import Path
import sys
import numpy as np
from skyfield.api import load, load_file, wgs84

folder, bsp = map(Path, sys.argv[1:])
assert hashlib.sha256(bsp.read_bytes()).hexdigest() == 'a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph = load_file(str(bsp))
ts = load.timescale(builtin=True)
base = ts.utc(2027,1,np.arange(1,366))
districts = json.loads(Path("research/selangor-2027.json").read_text())
output = {}
for d in districts:
    name = d["area"]
    raw = (folder/(name+".csv")).read_bytes()
    assert hashlib.sha256(raw).hexdigest() == d["digest"]
    refs = raw.decode().strip().splitlines()
    control = (folder/(name+"-physical.csv")).read_text().splitlines()
    assert len(control) == len(refs) == 365
    candidates = []
    for lat,lon in d["points"]:
        observer = eph["earth"] + wgs84.latlon(lat, lon)
        low, high = np.full(365,270.), np.full(365,420.)
        for _ in range(24):
            mid = (low+high)/2
            altitude = observer.at(base+(mid-480)/1440).observe(eph["sun"]).apparent().altaz()[0].degrees
            low,high = np.where(altitude < -18,mid,low), np.where(altitude < -18,high,mid)
        assert np.max(abs(altitude+18)) < .00001
        candidates.append(high*60)
    values = []
    for i,sec in enumerate(np.max(candidates,axis=0)):
        date,ref,*_ = refs[i].split(",")
        day,other = control[i].split(",")
        assert day == date == (dt.date(2027,1,1)+dt.timedelta(days=i)).isoformat()
        assert abs(float(other)-sec)<1
        values.append([date,int(ref),round(float(sec),3),float(other)])
    output[name] = values
Path("test-data/private/swarm/jakim42/selangor.json").write_text(json.dumps(output))
