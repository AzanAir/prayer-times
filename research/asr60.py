"""Geometric Asr at two fixed points. No reference times are used."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo
import json
import math
import ephem

london = ZoneInfo("Europe/London")
solar = ephem.Sun()

def point(lat,lon):
    observer = ephem.Observer()
    observer.lat,observer.lon = str(lat),str(lon)
    observer.pressure = 0
    return observer

def crossings(observer,day):
    observer.date = noon = observer.next_transit(solar,start=ephem.Date(day))
    solar.compute(observer)
    noon_shadow = 1/math.tan(solar.alt)
    result = []
    for scale in (1,2):
        observer.horizon = math.atan(1/(scale+noon_shadow))
        instant = observer.next_setting(solar,start=noon,use_center=True)
        local = instant.datetime().replace(tzinfo=timezone.utc).astimezone(london)
        assert local.date()==day.date() and instant > noon
        observer.date = instant
        solar.compute(observer)
        assert abs(1/math.tan(solar.alt)-noon_shadow-scale)<0.0001
        result.append(round((local.replace(tzinfo=None)-day).total_seconds(),3))
    assert result[1]>result[0]
    return result

points = [point(51.497428,-0.399292),point(51.5073,-0.12755)]
rows = {}
for offset in range(730):
    day = datetime(2026,1,1)+timedelta(days=offset)
    rows[day.date().isoformat()] = [crossings(p,day) for p in points]
Path("test-data/private/swarm/asr60/solar.json").write_text(json.dumps(rows,sort_keys=True))
