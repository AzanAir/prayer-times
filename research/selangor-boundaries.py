"""Recheck every two-minute dawn discrepancy with independent solar ephemerides."""
import datetime as dt
import hashlib
import json
from pathlib import Path
import sys
import ephem
from skyfield.api import load, load_file, wgs84

assert ephem.__version__ == '4.2.1'
districts, extracts, bsp = map(Path, sys.argv[1:])
assert hashlib.sha256(districts.read_bytes()).hexdigest() == 'c0dae0a101ffcc0d8d4c3c760511cbad734f5821ee0a7332e19ae162fcbd1b9d'
assert hashlib.sha256(bsp.read_bytes()).hexdigest() == 'a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph = load_file(str(bsp))
ts = load.timescale(builtin=True)
sun = ephem.Sun()
here = Path(__file__).resolve().parent
review = here.parent/'site/calendar/review'
manifest = {s['area']:s for s in json.loads((here/'selangor-2027.json').read_text())}
features = {f['id']:f['geometry']['coordinates'] for f in json.loads(districts.read_text())['features']}
def dawn(point, start):
    lat, lon = point
    o = ephem.Observer()
    o.lat, o.lon = str(lat), str(lon)
    o.pressure, o.horizon = 0, '-18'
    return float(o.next_rising(sun, start=ephem.Date(start), use_center=True)-ephem.Date(start))*86400

def check(point, start):
    observer = eph['earth'] + wgs84.latlon(*point)
    t = ts.from_datetime(start.replace(tzinfo=dt.timezone.utc))
    def altitude(seconds):
        return observer.at(t+seconds/86400).observe(eph['sun']).apparent().altaz()[0].degrees
    lo, hi = 4*3600, 8*3600
    assert altitude(lo) < -18 < altitude(hi)
    for _ in range(25):
        mid = (lo+hi)/2
        if altitude(mid)<-18:
            lo = mid
        else:
            hi = mid
    return (lo+hi)/2

out = []
for r in json.loads((review/'selangor-boundaries.json').read_text()):
    area = r['area']
    if area == 'WLY01':
        assert not r['misses']
        continue
    m = manifest[area]
    table = (extracts/(area+'.csv')).read_bytes()
    assert hashlib.sha256(table).hexdigest() == m['digest']
    times = {line.split(',')[0]:int(line.split(',')[1]) for line in table.decode().splitlines()}
    rings = features['SGR-'+area.replace('hulu-', 'ulu-')]
    vertices = {(lat, lon) for polygon in rings for ring in polygon for lon, lat in ring}
    assert len(vertices) == r['vertices']
    for miss in r['misses']:
        if miss['key'] != 'fajr':
            continue
        date = miss['date']
        start = dt.datetime.fromisoformat(date)-dt.timedelta(hours=8)
        printed = times[date]*60
        offsets = {p:dawn(p,start)-printed for p in vertices}
        west = tuple(m['points'][0])
        latest = max(offsets,key=offsets.get)
        def result(point):
            delta = check(point,start)-printed
            assert abs(offsets[point]-delta)<1
            return dict(point=point,ephem=round(offsets[point],3),jpl=round(delta,3))
        out.append(dict(area=area,date=date,minute=times[date],western=result(west),latest=result(latest),
                        after=sum(v>0 for v in offsets.values()),over60=sum(v>60 for v in offsets.values())))
(review/'selangor-crossings.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
