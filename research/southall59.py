"""Recompute 2026 solar crossings independently. Input clocks only for altitude diagnostics."""
import csv
from datetime import datetime, timedelta
from pathlib import Path
import math
import ephem
import json

root = Path("test-data/private")
calendar = root / "0.5.0/mwl/Southall%20UB2%205NS.csv"
out = root / "swarm/southall59/solar.json"
sun = ephem.Sun()

def solar(lat,lon,start,row):
    observer = ephem.Observer()
    observer.lat,observer.lon = str(lat),str(lon)
    observer.pressure = 0
    observer.date = noon = observer.next_transit(sun,start=ephem.Date(start))
    def event(angle,am):
        observer.horizon = angle
        transition = observer.previous_rising if am else observer.next_setting
        return round((transition(sun,start=noon,use_center=True)-ephem.Date(start))*1440,5)
    def depth(key):
        h,m = map(int,row[key].split(":"))
        observer.date = start+timedelta(hours=h,minutes=m)
        sun.compute(observer)
        return round(-math.degrees(sun.alt),4)
    return dict(dawn=event("-18",True),rise=event("-0:50",True),transit=round(1440*(noon-ephem.Date(start)),5),
                sunset=event("-0:50",False),night=event("-17",False),fajrAngle=depth("fajr"),ishaAngle=depth("isha"))

res = {}
with calendar.open() as f:
    for row in csv.DictReader(f):
        start = datetime.fromisoformat(row["date"])
        res[row["date"]] = dict(southall=solar(51.497428,-0.399292,start,row),charing=solar(51.5073,-0.12755,start,row))
out.write_text(json.dumps(res,sort_keys=True))
