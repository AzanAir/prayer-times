"""Cross-check each changed solar night using a pinned DE421 kernel and WGS84."""
import datetime as dt
import hashlib
import json
from pathlib import Path
import sys
import numpy as np
from skyfield.api import load,load_file,wgs84
from zoneinfo import ZoneInfo
assert hashlib.sha256(Path(sys.argv[1]).read_bytes()).hexdigest()=='a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph=load_file(sys.argv[1])
ts=load.timescale(builtin=True)
sun,earth=eph['sun'],eph['earth']
folder=Path(__file__).resolve().parents[1]/'site/calendar/review'
control=json.loads((folder/'returning-dawn.json').read_text())
results=[]
for row,line in zip(control,Path(sys.argv[2]).read_text().splitlines(),strict=True):
    p=json.loads(line)
    assert row['id']==p['id']
    days=p['changes']
    observer=earth+wgs84.latlon(p['lat'],p['lon'])
    dates=[dt.date.fromisoformat(d['date']) for d in days]
    start=ts.utc([d.year for d in dates],[d.month for d in dates],[d.day for d in dates])
    def alt(t):
        return observer.at(start+t).observe(sun).apparent().altaz()[0].degrees
    minimum=np.full(len(days),-p['lon']/360)
    for minutes in (30,3,0.3):
        h=minutes/1440
        a,b,c=alt(minimum-h),alt(minimum),alt(minimum+h)
        curvature=a+c-2*b
        assert np.all(curvature>0)
        step=(a-c)/(2*curvature)
        assert np.max(np.abs(step))<1
        minimum+=step*h
    depth=-alt(minimum)
    exists=depth>=18
    assert not exists[0] and np.all(exists[2:])
    assert np.sum(exists)==row['direct']
    lo,hi=minimum,minimum+0.45
    for _ in range(25):
        mid=(lo+hi)/2
        below=alt(mid)<-18
        lo,hi=np.where(below,mid,lo),np.where(below,hi,mid)
    dawn=(lo+hi)/2*1440
    epoch=dt.date(1970,1,1)
    def score(key):
        error=np.abs(dawn-np.array([d[key]-(date-epoch).days*1440 for d,date in zip(days,dates)]))
        return [int(np.sum(exists & (error<=k))) for k in (1,2,3)]
    def local(i):
        day=dt.datetime.combine(dates[i],dt.time(),dt.timezone.utc)
        return (day+dt.timedelta(minutes=round(dawn[i]))).astimezone(ZoneInfo(p['zone'])).isoformat()
    first=int(np.argmax(exists))
    results.append(dict(id=p['id'],year=row['year'],days=len(days),direct=int(np.sum(exists)),
        base=score('base'),trial=score('trial'),depth=round(float(depth[1]),6),
        first=dates[first].isoformat(),clock=local(first)))
(folder/'returning-dawn-jpl.json').write_text(json.dumps(results,separators=(',',':'))+'\n')
