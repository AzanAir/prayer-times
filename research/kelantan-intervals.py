"""Audit printed intervals independently of AzanAir and of any common clock shift."""
import datetime as dt
import hashlib
import json
import math
from pathlib import Path
import sys
import ephem

assert ephem.__version__ == '4.2.1'
folder = Path(sys.argv[1])
root = Path(__file__).resolve().parents[1]
output = root / 'site/calendar/review'
zones = json.loads((root / 'research/malaysia-jupem.json').read_text())
archive = json.loads((output / 'jakim-direct.json').read_text())
fields = 'fajr syuruk dhuhr asr maghrib isha'.split()
sun = ephem.Sun()
months = 'Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis'.split()
results = []
cities = {}
for line in Path(sys.argv[2]).read_text().splitlines():
    row = json.loads(line)
    coords = row['lat'], row['lon']
    assert cities.setdefault(row['id'], coords) == coords

def dms(v):
    return v[0]+v[1]/60+v[2]/3600

def minute(v):
    return int(v[:2])*60+int(v[3:5])

def crossing(depression, pm):
    observer.horizon = -math.radians(depression)
    fn = observer.next_setting if pm else observer.previous_rising
    return (fn(sun, start=noon, use_center=True)-start)*1440

for ref in archive:
    zone = ref['zone']
    points = zones[zone]['points']
    if len(points) != 1:
        continue
    for point in ['zone','city']:
        calendar = json.loads((folder / (zone+'-direct.json')).read_text())
        assert calendar['zone'] == zone and len(calendar['prayerTime']) == 365
        clocks = []
        observer = ephem.Observer()
        observer.pressure = 0
        coords = cities[zone] if point == 'city' else tuple(map(dms,points[0]))
        observer.lat, observer.lon = map(str,coords)
        tests = [(False,18),(False,19),(False,20),(True,17),(True,18)]
        scores = [{'period':'evening' if pm else 'morning','angle':angle,'within':[0]*4,'interval':[0]*4} for pm,angle in tests]
        for j,row in enumerate(calendar['prayerTime']):
            day = dt.date(2026,1,1)+dt.timedelta(days=j)
            assert row['date'] == f'{day.day:02}-{months[day.month-1]}-2026'
            clocks.append([day.isoformat()]+[row[f][:5] for f in fields])
            start = ephem.Date(dt.datetime.combine(day,dt.time())-dt.timedelta(hours=8))
            noon = observer.next_transit(sun,start=start)
            horizon = [crossing(50/60,pm) for pm in (False,True)]
            for (pm,angle),score in zip(tests,scores):
                raw = crossing(angle,pm)
                target = minute(row['isha' if pm else 'fajr'])
                anchor = minute(row['maghrib' if pm else 'syuruk'])
                delta = abs(math.ceil(math.floor(raw*60)/60)-target)
                # Round only the elapsed interval. Uniform time shifts cancel before scoring.
                gap = abs(round(raw-horizon[pm])-(target-anchor))
                for n in range(4):
                    score['within'][n] += delta <= n
                    score['interval'][n] += gap <= n
        assert hashlib.sha256(json.dumps(clocks,separators=(',',':')).encode()).hexdigest() == ref['sha256']
        results.append({'zone':zone,'point':point,'coords':coords,'scores':scores})
        print(zone,[(s['within'][1],s['interval'][1],s['interval'][3]) for s in scores])
assert len(results)==16
(output/'kelantan-intervals.json').write_text(json.dumps(results,separators=(',',':'))+'\n')
