"""Recompute the same point hypotheses independently of the TypeScript solar solver."""
import csv
import json
from pathlib import Path
import sys
from zoneinfo import ZoneInfo
import ephem
from solar_clock import crossings, minute

assert ephem.__version__ == '4.2.1'
archive = json.loads(Path('test-data/private/swarm/paired6/diyanet-2027.json').read_text())
with open(sys.argv[1]) as file:
    december = list(csv.reader(file))
cases = json.load(sys.stdin)
for key, variants in cases.items():
    zone = ZoneInfo({'M3M6P': 'Africa/Lagos', 'TMBJ3': 'Africa/Mogadishu'}[key[:5]])
    dates = december if key.endswith('2026') else archive[key[:5]]['old']
    for model in variants.values():
        observer = ephem.Observer()
        lat, lon = model['point']
        observer.lat, observer.lon, observer.pressure = str(lat), str(lon), 0
        counts = model['ephem'] = [[0] * 4 for _ in range(6)]
        assert len(dates) == model['days']
        for date, *times in dates:
            check = crossings(observer, zone, date, 17)
            for i, (printed, solar) in enumerate(zip(times, check, strict=True)):
                diff = abs(minute(printed) - solar)
                for k in range(4):
                    counts[i][k] += int(diff <= k)
json.dump(cases, sys.stdout)
