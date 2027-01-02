"""Generate [preceding sunset,current sunrise] nearest UTC minutes on the solar night
before the given local noon. Missing crossings remain null, even across polar gaps.
Run offline with PyEphem 4.2.1. No annual prayer times are inputs.
"""
import datetime as dt
import json
from pathlib import Path
from zoneinfo import ZoneInfo
import ephem, sys
assert ephem.__version__=='4.2.1'
folder=Path('test-data/private/swarm/moon105')
samples=json.loads((folder.parents[3]/'site/calendar/review/moon104.json').read_text())['rows']
for row in json.loads(Path("../location-catalog/locations.json").read_text()):
    year={"3EBFT":2029,"ETBMX":2026,"C8R66":2028,"39R3H":2025}.get(row["id"])
    if year:
        samples.append(dict(row,option=0,year=year,days=366 if year==2028 else 365))
sweep = "--sweep" in sys.argv
if sweep:
    samples=[dict(r,option=0,year=2025,days=1826) for r in json.loads(Path("../location-catalog/locations.json").read_text()) if abs(r['latitude'])>=65]
data={}
for r in samples:
    if r['option']!=0:
        continue
    local=ZoneInfo(r['timezone'])
    observer=ephem.Observer()
    observer.pressure=observer.elevation=0
    observer.lat,observer.lon=str(r['latitude']),str(r['longitude'])
    observer.horizon='-0:50'
    sun=ephem.Sun()
    days=data[r['id']]={}
    dst=[]
    for i in range(r['days']):
        d=dt.datetime(r['year'],1,1,tzinfo=local)+dt.timedelta(days=i)
        start=ephem.Date(d.astimezone(dt.timezone.utc).replace(tzinfo=None))
        noon=observer.next_transit(sun,start=start)
        low=observer.previous_antitransit(sun,start=noon)
        prior=observer.previous_transit(sun,start=low)
        def crossing(fn,lo,hi):
            try:
                instant=fn(sun,start=lo,use_center=True)
            except (ephem.AlwaysUpError,ephem.NeverUpError):
                return None
            if not lo<instant<hi:
                return None
            return instant.datetime().replace(tzinfo=dt.timezone.utc).astimezone(local)
        evening=crossing(observer.next_setting,prior,low)
        morning=crossing(observer.next_rising,low,noon)
        minutes=[int(t.timestamp()/60+0.5) if t else None for t in (evening,morning)]
        date=d.date().isoformat()
        days[date]=minutes
        if evening and morning:
            assert 0<minutes[1]-minutes[0]<1440
            if evening.utcoffset()!=morning.utcoffset():
                dst.append(date)
    print(r["id"],sum(None not in v for v in days.values()),dst)
assert len(data)==(29 if sweep else 12)
(folder/('sweep.json' if sweep else 'independent.json')).write_text(json.dumps(data,indent=2)+'\n')
