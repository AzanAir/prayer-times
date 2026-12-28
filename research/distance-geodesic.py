"""Cross-check archived distance inputs with GeographicLib 2.1, without clock data."""
from geographiclib.geodesic import Geodesic
from pathlib import Path
import json
from math import floor

root = Path(__file__).resolve().parents[1]
source = json.loads((root/'test-data/private/swarm/asia24/report.json').read_text())
review = json.loads((root/'site/calendar/review/distance-consensus.json').read_text())
sphere = Geodesic(6371000, 0)
models = [sphere, Geodesic.WGS84]
target = [21.4225, 39.8262]
largest = 0
for r, report in zip(source['rows'], review['sites'], strict=True):
    assert r['id'] == report['id']
    g = [model.Inverse(*r['origin'], *target) for model in models]
    delta = [v['s12']/1000-r['wanted'] for v in g]
    for distance, field in zip(delta, ['delta','other']):
        largest = max(largest, abs(distance-r[field])*1000)
    if not report['eligible']:
        continue
    for name in ['fixed', 'projected', 'conservative']:
        point = r['cases'][name]['point']
        for model in models:
            v = model.Inverse(*point, *target)
            assert floor(v['azi1'] % 360) == r['bearing']
        if name != 'conservative':
            assert abs(sphere.Inverse(*point, *target)['s12']-1000*r['wanted']) < .001
        if name != 'fixed':
            move = delta[0] if name == 'projected' else (min(map(abs, delta))-1)*(1 if delta[0]>0 else -1)
            p = sphere.Direct(*r['origin'],g[0]['azi1'],1000*move)
            assert sphere.Inverse(*point,p['lat2'],p['lon2'])['s12'] < .001
assert largest < .001
print(len(source['rows']), 'sites, maximum discrepancy in metres', largest)
