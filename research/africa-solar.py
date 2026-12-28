"""Cross-check the African calendar hypotheses with PyEphem, no clock fitting."""
import csv
import datetime as dt
import json
from pathlib import Path
import sys
from zoneinfo import ZoneInfo
import ephem
from solar_clock import crossings, minute

assert ephem.__version__ == '4.2.1'
folder = Path(__file__).resolve().parents[1] / 'site/calendar/review'
catalog = {p['id']:p for p in json.loads((folder.parents[3]/'location-catalog/locations.json').read_text())}
rows = json.loads(Path(sys.argv[1]).read_text())
with open(sys.argv[2]) as f:
    earlier = list(csv.reader(f))
result = {}
for key, year in [('TMBJ3',2027),('M3M6P',2027),('M3M6P',2026)]:
    point = catalog[key]
    zone = ZoneInfo(point['timezone'])
    dates = rows[key]['old'] if year == 2027 else earlier
    start = dt.date(year,1 if year==2027 else 12,1)
    assert len(dates) == (365 if year==2027 else 31)
    options = {'catalog':(point['latitude'],point['longitude'],0)}
    if key=='TMBJ3':
        options['clock'] = (point['latitude'],point['longitude'],-4)
    else:
        options['un'] = (9.21446808038,7.1690038878,0)
    scores = result[key+str(year)] = {}
    for model,(lat,lon,shift) in options.items():
        observer = ephem.Observer()
        observer.lat,observer.lon,observer.pressure = str(lat),str(lon),0
        counts = scores[model] = [[0]*4 for _ in range(6)]
        for i,(date,*times) in enumerate(dates):
            assert date == (start+dt.timedelta(days=i)).isoformat()
            solar = crossings(observer,zone,date,17)
            for j,(printed,computed) in enumerate(zip(times,solar,strict=True)):
                diff = abs(minute(printed)-computed-shift)
                for k in range(4):
                    counts[j][k] += int(diff<=k)
        print(key,year,model,[c[1] for c in counts],sum(c[0] for c in counts))
(folder/'africa-solar.json').write_text(json.dumps(result)+'\n')
