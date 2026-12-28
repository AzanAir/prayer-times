"""Generate unrounded Asr UTC minutes independently of the comparison calendar."""
import datetime as dt
import json
import math
from pathlib import Path

import ephem

assert ephem.__version__ == '4.2.1'
points = Path(__file__).resolve().parents[1] / 'site/calendar/review/implementation.json'
for method, p in json.loads(points.read_text()).items():
    obs = ephem.Observer()
    obs.pressure = 0
    obs.lat, obs.lon = str(p['latitude']), str(p['longitude'])
    factor = 2 if p['madhab'] == 'hanafi' else 1
    sun = ephem.Sun()
    for i in range(365):
        date = dt.date(2027, 1, 1) + dt.timedelta(days=i)
        start = ephem.Date(date.isoformat().replace('-', '/'))
        obs.date = start - p['longitude']/360
        obs.date = obs.next_transit(sun)
        sun.compute(obs)
        assert sun.alt > 0
        obs.horizon = math.atan(1/(factor + 1/math.tan(sun.alt)))
        event = obs.next_setting(sun, use_center=True)
        assert obs.date < event < obs.date + 0.5
        print(f'{method},{date},{1440*(event-start):.8f}')
