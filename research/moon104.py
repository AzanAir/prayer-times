"""Offline, run with Python 3.9+ and PyEphem 4.2.1. No calendar times used as inputs."""
import datetime as dt
import json
from pathlib import Path
from zoneinfo import ZoneInfo
import ephem, sys

assert ephem.__version__ == '4.2.1'
folder = Path('test-data/private/swarm/moon104')
sites = json.loads((folder.parents[3] / 'site/calendar/review/moon85.json').read_text())
catalog = json.loads(Path("../location-catalog/locations.json").read_text())
for item in catalog:
    if item["id"] in ("7QE3N","RXJ9F"):
        sites.append(dict(item,year=2028,days=366,madhab="standard"))
sweep = "--sweep" in sys.argv
if sweep:
    sites = [dict(p,madhab="standard",year=2025,days=1826) for p in catalog if abs(p["latitude"])>=65]
output = {}
for r in sites:
    if r['madhab'] != 'standard':
        continue
    days = output[r['id']] = {}
    local = ZoneInfo(r['timezone'])
    observer = ephem.Observer()
    observer.lat = str(r['latitude'])
    observer.lon = str(r['longitude'])
    observer.pressure = 0
    observer.elevation = 0
    sun = ephem.Sun()
    for i in range(r['days']):
        start = dt.datetime(r['year'],1,1,tzinfo=local) + dt.timedelta(days=i)
        utc = ephem.Date(start.astimezone(dt.timezone.utc).replace(tzinfo=None))
        # Upper culmination below the geometric -50' centre altitude means
        # neither horizon event exists during this local solar day.
        observer.date = observer.next_transit(sun, start=utc)
        sun.compute(observer)
        if sun.alt >= ephem.degrees('-0:50'):
            continue
        observer.horizon = '-18'
        a, b = [fn(sun, start=utc, use_center=True).datetime().replace(tzinfo=dt.timezone.utc)
                for fn in (observer.next_rising, observer.next_setting)]
        assert a < b and a.astimezone(local).date() == b.astimezone(local).date() == start.date()
        days[start.date().isoformat()] = [int(x.timestamp()/60+0.5) for x in (a,b)]
    print(r['id'],len(days))
assert len(output)==(29 if sweep else 8)
(folder / ('sweep.json' if sweep else 'independent.json')).write_text(json.dumps(output,indent=2)+'\n')
