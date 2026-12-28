"""Independently check the 2025 KDH02 night crossing before a calendar comparison."""
import datetime as dt
import hashlib
import json
from pathlib import Path
import sys
import numpy as np
from skyfield.api import load, load_file, wgs84

root = Path(__file__).resolve().parents[1]
eph_path, zone_path, base_path = map(Path, sys.argv[1:])
assert hashlib.sha256(eph_path.read_bytes()).hexdigest() == 'a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph = load_file(str(eph_path))
ts = load.timescale(builtin=True)
dates = [dt.date(2025, 1, 1) + dt.timedelta(days=i) for i in range(365)]
start = ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))
sites = json.loads((root / 'research/malaysia-jupem.json').read_text())


def degrees(dms):
    d,m,s = dms
    return d + m/60 + s/3600


def crossing(lat, lon):
    observer = eph['earth'] + wgs84.latlon(lat, lon)

    def above(minutes):
        instant = start + minutes / 1440
        return observer.at(instant).observe(eph['sun']).apparent().altaz()[0].degrees > -18

    lo, hi = np.full(365,660.), np.full(365,840.)
    assert np.all(above(lo)) and not np.any(above(hi))
    for _ in range(24):
        mid = (lo + hi) / 2
        before = above(mid)
        lo, hi = np.where(before,mid,lo), np.where(before,hi,mid)
    return (lo + hi) / 2 + 480


def calendar(path, code):
    data = json.loads(path.read_text())
    assert data["zone"] == code and len(data["prayerTime"]) == 365
    out=[]
    for date, r in zip(dates,data["prayerTime"]):
        assert r["date"] == date.strftime('%d-')+'Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis'.split()[date.month-1]+'-2025'
        h,m,s = map(int,r["isha"].split(":"))
        assert s == 0
        out.append(h*60+m)
    return np.array(out)


def check(minutes):
    error = np.ceil(np.floor(minutes * 60) / 60).astype(int) - printed
    return dict(hits=[int(np.sum(abs(error)<=t)) for t in range(4)],
                misses=[[d.isoformat(),int(e),round(float((v-p)*60),2),int(p-b)]
                        for d,e,v,p,b in zip(dates,error,minutes,printed,base) if abs(e)>1])


printed = calendar(zone_path,"KDH02")
base = calendar(base_path,"KDH01")
point = crossing(5.64643,100.497881)
latest = np.max([crossing(degrees(a),degrees(b)) for a,b in sites["KDH02"]["points"]],axis=0)
result = dict(year=2025,city=check(point),zone=check(latest))
print(result["city"]["hits"],result["zone"])
(root/'site/calendar/review/kedah-isha.json').write_text(json.dumps(result)+'\n')
