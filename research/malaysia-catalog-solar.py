"""Recompute six daylight and twilight crossings at candidate points, offline."""
import datetime as dt
import json
import math
from pathlib import Path
import sys
import ephem

assert ephem.__version__ == '4.2.1'
folder = Path(sys.argv[1])
root = Path(__file__).resolve().parents[1]
zones = json.loads((root / "research/malaysia-jupem.json").read_text())
extended = sys.argv[2:]==['--additional-2027']
annual = extended or sys.argv[2:]==['--2027']
extra25 = sys.argv[2:]==['--additional-2025']
previous = extra25 or sys.argv[2:]==['--2025']
if previous:
    primary=json.loads((root / "site/calendar/jakim.json").read_text())["points"]
    if extra25:
        skip={row[0] for row in primary} | {"KDH02","KDH05"}
        zones={code:p for code,p in zones.items() if code not in skip}
        assert len(zones)==15
    else:
        zones={row[0]:zones[row[0]] for row in primary}
controls = len(sys.argv)>2 and not annual and not previous
if annual:
    sample=json.loads((root / "site/calendar/jakim.json").read_text())
    if extended:
        primary={row[0] for row in sample["points"]}
        zones={code:p for code,p in zones.items() if code not in primary and code not in {"KDH02","KDH05","SGR02","SGR03"}}
        assert len(zones)==13
    else:
        zones={row[0]:zones[row[0]] for row in sample["points"]}
    districts=json.loads((root/"research/selangor-2027.json").read_text())
    hulu=next(d['points'] for d in districts if d['area']=='hulu-selangor')
if controls:
    assert sys.argv[2:]==['--kedah']
    zones.update(json.loads((root / "research/kedah-controls.json").read_text()))
    zones={k:v for k,v in zones.items() if k.startswith("KDH")}
sun = ephem.Sun()


def crossings(observer, start):
    transit = observer.next_transit(sun, start=start)
    observer.date = transit
    sun.compute(observer)
    shadow = math.degrees(math.atan(1 / (1 + 1/math.tan(sun.alt))))

    def event(altitude, pm=False):
        observer.horizon = str(altitude)
        fn = observer.next_setting if pm else observer.previous_rising
        return fn(sun, start=transit, use_center=True)

    raw = (event(-18), event(-50/60), transit, event(shadow,True), event(-50/60,True), event(-17 if zone.startswith("KTN") else -18,True))
    assert all(start < a < b < start+1 for a,b in zip(raw,raw[1:]))
    return [(v-start)*1440 + int(i==2) for i,v in enumerate(raw)]



for zone,z in zones.items():
    def dms(v):
        return v[0]+v[1]/60+v[2]/3600
    points = [[dms(a),dms(b)] for a,b in z["points"]]
    if zone in ("WLY01","SGR01"):
        points.append([2+38/60+5.1/3600,101+37/60+35.6/3600])
    elif zone=="SGR02":
        points=[[3+49/60,100+49/60],[3.59796,101.34873],[3.18654,101.49196]]
    elif zone=="SGR03":
        points=[[3+1/60,101.25],[2.97983,101.577],[2.81765,101.68152]]
    if annual and zone=="PLS01":
        points.append([6.53059,100.37136])
    if annual and zone=="WLY01":
        points=[[3.15534,101.61347],[3.19142,101.75872],[2.89906,101.65841],[2.92907,101.73129]]
    if annual and zone=="SGR01":
        points=hulu
    observers=[]
    for lat,lon in points:
        o=ephem.Observer()
        o.lat,o.lon=str(lat),str(lon)
        o.pressure=0
        observers.append(o)
    for year in ([2024,2026] if controls else [2027] if annual else [2025] if previous else [2026]):
      prefix="solar24" if year==2024 else "solar27" if annual else "solar25" if previous else "solar"
      with (folder/f"{prefix}-{zone}.csv").open('w') as f:
        for i in range(366 if year==2024 else 365):
            date=dt.datetime(year,1,1)+dt.timedelta(days=i)
            start=ephem.Date(date-dt.timedelta(hours=8))
            daily=zip(*(crossings(o,start) for o in observers))
            print(date.date(),*[round((min if j==1 else max)(v),6) for j,v in enumerate(daily)],sep=',',file=f)
