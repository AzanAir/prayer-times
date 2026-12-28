"""Measure both fits against an independent moving Sun at the catalog point."""
import json
from pathlib import Path
import sys
import datetime as dt
from zoneinfo import ZoneInfo
import ephem
from solar_clock import crossings, minute

assert ephem.__version__ == '4.2.1'
folder=Path(__file__).resolve().parents[1]/'site/calendar/review'
points={p['id']:p for p in json.loads((folder.parents[3]/'location-catalog/locations.json').read_text())}
rows=json.loads(Path(sys.argv[1]).read_text())
study=json.loads((folder/'printed-week.json').read_text())
result=[]
for key,angle in [('TMBJ3',17),('SXHWY',16)]:
    point=points[key]
    observer=ephem.Observer()
    observer.lat,observer.lon,observer.pressure=str(point['latitude']),str(point['longitude']),0
    zone=ZoneInfo(point['timezone'])
    model=study['annual']['changed'][key]
    shift,=map(int,model['shifts'])
    trial=[[0]*4 for _ in range(6)]
    base=[[0]*4 for _ in range(6)]
    evidence=[]
    for i,(date,*ref) in enumerate(rows[key]['old']):
        assert date==(dt.date(2027,1,1)+dt.timedelta(days=i)).isoformat()
        calc=crossings(observer,zone,date,angle)
        errors=[minute(t)-m for t,m in zip(ref,calc,strict=True)]
        if i<7:
            evidence.append(errors)
            continue
        for j,diff in enumerate(errors):
            for n in range(4):
                base[j][n]+=int(abs(diff)<=n)
                trial[j][n]+=int(abs(diff-shift)<=n)
    medians=[sorted(r[j] for r in evidence)[3] for j in [1,2,4]]
    assert i==364 and model['days']==358
    print(key,medians,shift,base,trial)
    result.append(dict(id=key,angle=angle,days=358,medians=medians,shift=shift,base=base,trial=trial))
(folder/'printed-week-solar.json').write_text(json.dumps(result)+'\n')
