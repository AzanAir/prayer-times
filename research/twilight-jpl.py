"""Offline cross-check for the 22 selected twilight crossings, not a calendar replay.

From prayer-times after building dist:
  python3 research/twilight-jpl.py /path/to/de421.bsp test-data/private/swarm/twilight16/ephem.csv

Python 3.11+, Skyfield 1.55, Node.js. Regenerate the PyEphem 4.2.1 input
with research/twilight-physical.py. No published prayer clocks are needed.
"""
import csv
import datetime as dt
import hashlib
import json
import math
import subprocess
import sys
from pathlib import Path
from zoneinfo import ZoneInfo

import skyfield
from skyfield.api import load, load_file, wgs84

root = Path(__file__).resolve().parents[1]
review = root / 'site/calendar/review'
kernel, physical = map(Path, sys.argv[1:])
assert skyfield.__version__ == '1.55'
assert hashlib.sha256(kernel.read_bytes()).hexdigest() == 'a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph = load_file(str(kernel))
ts = load.timescale(builtin=True)
sun = eph['sun']
points = {p['id']: p for p in json.loads((root.parent / 'location-catalog/locations.json').read_text())}
sample = json.loads((review / 'twilight-inspection.json').read_text())['residuals']
assert len(sample) == len({(r['id'], r['date'], r['key']) for r in sample}) == 22
assert all(r['key'] in ('fajr', 'isha') and r['status'] == 'crossing' for r in sample)

# Only read computed UTC offsets for the selected dates. The date origin is
# midnight UTC, not midnight in the location's civil time zone.
wanted = {(r['id'], r['date']) for r in sample}
py = {}
with physical.open(newline='') as f:
    for site, date, dawn, night in csv.reader(f):
        if (site, date) in wanted:
            assert (site, date) not in py
            py[site, date] = {'fajr': dawn, 'isha': night}
assert py.keys() == wanted

# Query the actual public inspection APIs. Keep UTC day rollover intact.
script = """
import {readFileSync} from 'node:fs';
import {inspectDiyanetDawn,inspectDiyanetIsha} from './dist/index.js';
const data = JSON.parse(readFileSync(0,'utf8'));
console.log(JSON.stringify(data.map(({point,date,key})=>{
  const fn=key==='fajr'?inspectDiyanetDawn:inspectDiyanetIsha;
  const r=fn({...point,date,diyanetProfile:'world',polar:'seasonal',
    diyanetDawnTransition:'moving-sun-first'});
  if(r.status!=='crossing'||!r.solar)throw new Error('Missing solar crossing');
  return {angle:key==='fajr'?18:r.angle,minute:r.solar.utcMinute-Date.parse(date)/60000,
    estimateMinusSolar:r.estimate.utcMinute-r.solar.utcMinute};
})));
"""
requests = [dict(point=points[r['id']], date=r['date'], key=r['key']) for r in sample]
api = json.loads(subprocess.check_output(
    ['node', '--input-type=module', '-e', script], cwd=root,
    input=json.dumps(requests), text=True))


def crossing(point, date, angle, morning):
    """Bracket the requested branch without either comparison engine's time."""
    noon = dt.datetime.fromisoformat(date).replace(hour=12, tzinfo=ZoneInfo(point['timezone']))
    utc_midnight = dt.datetime.fromisoformat(date).replace(tzinfo=dt.timezone.utc)
    origin = ts.from_datetime(utc_midnight)
    observer = eph['earth'] + wgs84.latlon(point['latitude'], point['longitude'])

    def apparent(minute):
        return observer.at(origin + minute / 1440).observe(sun).apparent()

    # Find upper and adjacent lower meridian transits, rather than assuming
    # either twilight event lies on the named date in UTC.
    def transit(start, target_hours):
        value = start
        for _ in range(5):
            hours = apparent(value).hadec()[0].hours
            error = (hours - target_hours + 12) % 24 - 12
            value -= error * 60
        assert abs(error) * 3600 < 0.01
        return value

    center = transit((noon - utc_midnight).total_seconds() / 60, 0)
    edge = transit(center + (-720 if morning else 720), 12)
    lo, hi = sorted((center, edge))

    def signed(minute):
        # No refraction, observer height zero. Use the center of the Sun.
        altitude = apparent(minute).altaz()[0].degrees
        return (altitude + angle) * (1 if morning else -1)

    assert signed(lo) < 0 < signed(hi)
    for _ in range(30):
        mid = (lo + hi) / 2
        if signed(mid) < 0:
            lo = mid
        else:
            hi = mid
    return float((lo + hi) / 2)


rows = []
for r, model in zip(sample, api, strict=True):
    site, date, key = r['id'], r['date'], r['key']
    assert model['angle'] == r['angle']
    assert model['estimateMinusSolar'] == r['modelMinusSolar']
    jpl = crossing(points[site], date, r['angle'], key == 'fajr')
    independent = float(py[site, date][key])
    assert math.isfinite(jpl) and math.isfinite(independent)
    # JavaScript Math.round resolves ties toward +infinity, also for negative UTC minutes.
    rounded = math.floor(jpl + .5)
    rows.append(dict(id=site, date=date, key=key, angle=r['angle'],
                     solarMinusJplSeconds=round((model['minute'] - jpl) * 60, 4),
                     ephemMinusJplSeconds=round((independent - jpl) * 60, 4),
                     solarMinusJplMinutes=model['minute'] - rounded,
                     ephemMinusJplMinutes=math.floor(independent + .5) - rounded))


def summarize(items):
    return dict(count=len(items),
                solarExact=sum(r['solarMinusJplMinutes'] == 0 for r in items),
                solarWithinOne=sum(abs(r['solarMinusJplMinutes']) <= 1 for r in items),
                ephemExact=sum(r['ephemMinusJplMinutes'] == 0 for r in items),
                maxSolarSeconds=max(abs(r['solarMinusJplSeconds']) for r in items),
                maxEphemSeconds=max(abs(r['ephemMinusJplSeconds']) for r in items))


report = dict(kernel='DE421', skyfield=skyfield.__version__, all=summarize(rows),
              **{key: summarize([r for r in rows if r['key'] == key]) for key in ('fajr', 'isha')},
              rows=rows)
assert report['all']['solarWithinOne'] == 22
assert report['all']['maxEphemSeconds'] < 1
(review / 'twilight-jpl.json').write_text(json.dumps(report, indent=2) + '\n')
print(report['all'])
