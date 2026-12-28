"""Centre of the Sun at -15 degrees, pressure zero, UTC minutes from local date label."""
import datetime as dt
import hashlib
import json
import sys
from pathlib import Path
import ephem
import numpy as np
from skyfield.api import load, load_file, wgs84

root = Path(sys.argv[1])
bsp = Path(sys.argv[2])
assert hashlib.sha256(bsp.read_bytes()).hexdigest() == "a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph = load_file(str(bsp))
ts = load.timescale(builtin=True)
sample = json.loads((root / "king4/samples.json").read_text())
sites = {k: v[:2] for k, v in sample["sites"].items()}
sites["cleveland"] = json.loads((root / "isna6/inputs.json").read_text())["points"][0]
if sys.argv[3:] == ["--austin-extra"]:
    sites = {"austin": sites["austin"]}
    days = [r[0] for m in json.loads((root / "prior10/austin25.json").read_text())
            if not m["printed"] for r in m["rows"]]
    for name in ["ramadan", "december"]:
        days.extend(r[0] for r in json.loads((root / f"isna2/{name}.json").read_text())["rows"])
    assert len(set(days)) == len(days) == 251
    sample["rows"] = [{"site":"austin","date":d} for d in days]
elif sys.argv[3:]:
    raise ValueError("Unknown sample")
for key, (lat, lon) in sites.items():
    dates = [dt.date.fromisoformat(r["date"]) for r in sample["rows"] if r["site"] == key]
    if key == "cleveland":
        dates = [dt.date(2026,1,1) + dt.timedelta(days=i) for i in range(365)]
    observer = eph["earth"] + wgs84.latlon(lat, lon)
    start = ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))
    def altitude(minutes):
        return observer.at(start + minutes / 1440).observe(eph["sun"]).apparent().altaz()[0].degrees
    lo, hi = np.full(len(dates),360.), np.full(len(dates),840.)
    assert np.all(altitude(lo)<-15) and np.all(altitude(hi)>-15)
    for _ in range(25):
        mid = (lo + hi) / 2
        before = altitude(mid) < -15
        lo, hi = np.where(before,mid,lo), np.where(before,hi,mid)
    o = ephem.Observer()
    o.lat, o.lon, o.pressure, o.horizon = str(lat), str(lon), 0, "-15"
    for date, jpl in zip(dates,(lo+hi)/2):
        utc = ephem.Date(date.timetuple()[:3])
        py = (o.next_rising(ephem.Sun(), start=utc, use_center=True)-utc)*1440
        assert abs(py-jpl)*60 < 1
        print(key,date,round(float(jpl),7),round(py,7),sep=",")
