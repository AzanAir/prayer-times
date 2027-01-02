"""Independent, pressure-free center crossings. Run from repository root with PyEphem."""
from datetime import datetime, timedelta
from pathlib import Path
import ephem
o = ephem.Observer()
o.lat, o.lon, o.pressure = '55.741469','37.615561',0
for angle in [-16, -18, -50/60]:
    o.horizon = str(angle)
    errors = []
    for i in range(153):
        d = datetime(2022,8,1) + timedelta(days=i)
        o.date = d + timedelta(hours=8)
        try:
            t = o.previous_rising(ephem.Sun(),use_center=True).datetime()+timedelta(hours=3)
        except ephem.AlwaysUpError:
            continue
        assert t.date()==d.date()
        name = ['aug','sep','oct','nov','dec'][d.month-8]
        s = Path(f'test-data/private/swarm/moscow101/{name}.txt').read_text().splitlines()[d.day-1].split()[int(angle>-1)]
        m = int(s[:2])*60+int(s[2:])
        if angle>-1 and d.day in [27,31] and d.month==12:
            print(d.date(),t.time(),s)
        if i>=31:
            errors.append(round((t-d).total_seconds()/60)-m)
        if angle==-16 and 17<=d.day<=22 and d.month==8:
            print(d.date(),t.time(),s)
    print(ephem.__version__,angle,len(errors),min(errors),max(errors),sum(abs(e)<=1 for e in errors))
