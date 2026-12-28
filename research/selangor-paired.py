"""Test relative sunrise order under any common daily offset and floor rounding."""
import csv
import datetime as dt
import hashlib
import json
import math
from pathlib import Path
import sys
import ephem

assert ephem.__version__ == '4.2.1'
folder = Path(sys.argv[1])
review = Path(__file__).resolve().parents[1] / 'site/calendar/review'
zones = json.loads((review / 'zones.json').read_text())
west, east = zones['SGR01']['points']
assert west == zones['WLY01']['points'][0]
federal = zones['WLY01']['points'][1]
south = (2+38/60+5.1/3600, 101+37/60+35.6/3600)
sun = ephem.Sun()


def observer(lat, lon):
    o = ephem.Observer()
    o.lat, o.lon = str(lat), str(lon)
    o.pressure = 0
    o.horizon = '-0:50:00'
    return o


points = [observer(*p) for p in (west, east, federal, south, (east[0]+1, east[1]))]


def minute(clock):
    h, m = map(int, clock.split(':'))
    return 60*h+m


def load(zone, year):
    path = (folder / 'swarm/jakim' / f'{zone}-{year}.csv' if year < 2026 else
            folder / '0.5.0/additional/jakim' / zone / '2026.csv')
    with path.open() as f:
        rows = list(csv.DictReader(f))
    return rows, hashlib.sha256(path.read_bytes()).hexdigest()


pdf = folder / 'swarm/jakim/direct-wly21.csv'
expected = json.loads(Path(__file__).with_name('malaysia-years.json').read_text())['wly21']
assert hashlib.sha256(pdf.read_bytes()).hexdigest() == expected['digest']
with pdf.open() as f:
    printed = {row[0]: int(row[2]) for row in csv.reader(f)}
assert len(printed) == 365
years = []
for year in range(2020, 2027):
    a, ha = load('SGR01', year)
    b, hb = load('WLY01', year)
    start = dt.date(year, 1, 1)
    assert len(a) == len(b) == (dt.date(year+1, 1, 1)-start).days
    result = dict(year=year, days=len(a), digests=[ha,hb], same=[0]*6, later=0,
                  earlierByTwo=0, minSeparation=1440, maxSeparation=0,
                  impossible=[0]*3, robust=[0]*3, exact=[0]*3, rawMisses=0,
                  federalMisses=0, sameOtherFive=0, months=[0]*12)
    if year == 2021:
        result['federalPrint'] = dict(changed=0, impossible=0, misses=0)
    for i, (s, w) in enumerate(zip(a,b)):
        day = start + dt.timedelta(days=i)
        assert s['date'] == w['date'] == day.isoformat()
        fields = ['fajr','sunrise','dhuhr','asr','maghrib','isha']
        for k, field in enumerate(fields):
            result['same'][k] += s[field] == w[field]
        result['sameOtherFive'] += all(s[k] == w[k] for k in fields if k != 'sunrise')
        t = ephem.Date(dt.datetime.combine(day, dt.time()) - dt.timedelta(hours=8))
        ref, eastRise, kl, coast, trial = [(o.next_rising(sun,start=t,use_center=True)-t)*1440 for o in points]
        base = min(ref, eastRise, coast)
        control = min(ref, kl, coast)
        assert base < control
        observed = minute(s['sunrise']) - minute(w['sunrise'])
        if year == 2021:
            m = printed[w['date']]
            result['federalPrint']['changed'] += m != minute(w['sunrise'])
            result['federalPrint']['impossible'] += abs(base-control-minute(s['sunrise'])+m) >= 1
            result['federalPrint']['misses'] += abs(math.floor(control)-m) > 1
        result['later'] += observed > 0
        result['earlierByTwo'] += observed <= -2
        result['minSeparation'] = min(result['minSeparation'],control-base)
        result['maxSeparation'] = max(result['maxSeparation'],control-base)
        result['rawMisses'] += abs(math.floor(base)-minute(s['sunrise'])) > 1
        result['federalMisses'] += abs(math.floor(control)-minute(w['sunrise'])) > 1
        for j, candidate in enumerate([base, ref-2, trial]):
            # floor(x+c)-floor(y+c) differs from x-y by strictly less than 1.
            gap = abs(candidate-control-observed)
            result['impossible'][j] += gap >= 1
            result['robust'][j] += gap >= 1+10/60
            result['exact'][j] += math.floor(candidate)-math.floor(control) == observed
            if j == 0 and gap >= 1:
                result['months'][day.month-1] += 1
    years.append(result)
report = dict(source='PyEphem 4.2.1', variants=['three points','west minus two minutes','east latitude plus one degree'], years=years)
(review / 'selangor-paired.json').write_text(json.dumps(report,indent=2)+'\n')
