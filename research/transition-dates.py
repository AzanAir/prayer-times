"""No calendar inputs. Score UTC instants against two airless solar-centre calculations."""
import datetime as dt
import hashlib,json,math,sys
from pathlib import Path
from zoneinfo import ZoneInfo
import ephem
import numpy as np
from skyfield.api import load,load_file,wgs84
kernel=Path(sys.argv[1])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=="a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc"
eph=load_file(str(kernel))
ts=load.timescale(builtin=True)
assert ephem.__version__=='4.2.1'

points={r["id"]:r for r in json.loads(Path("../location-catalog/locations.json").read_text())}
years=json.loads(Path("test-data/private/swarm/day45/changes.json").read_text())
data={}
for year in years:
    for row in year["rows"]:
        assert (row["k"],row["from"],row["to"])==(0,0,-1)
        p=points[row['id']]
        data.setdefault(p['id'],dict(lat=p['latitude'],lon=p['longitude'],zone=p['timezone'],rows=[]))['rows'].append(row)
for site in data.values():
    rows=site['rows']
    obs=eph['earth']+wgs84.latlon(site['lat'],site['lon'])
    dates=[dt.date.fromisoformat(r['date']) for r in rows]
    start=ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))
    def f(t):
        return obs.at(start+t).observe(eph['sun']).apparent().altaz()[0].degrees+18
    midnight=np.full(len(rows),-site['lon']/360)
    for h in (1/24,1/144,1/1440,1/14400):
        a,b,c=f(midnight-h),f(midnight),f(midnight+h)
        assert np.all(a+c>2*b)
        midnight+=h*(a-c)/(2*(a+c-2*b))
    exists=f(midnight)<0
    lo,hi=midnight,midnight+0.25
    assert np.all(f(hi)>0)
    for _ in range(32):
        m=(lo+hi)/2
        before=f(m)<0
        lo,hi=np.where(before,m,lo),np.where(before,hi,m)
    observer=ephem.Observer()
    observer.lat,observer.lon=str(site['lat']),str(site['lon'])
    observer.pressure=0
    sun=ephem.Sun()
    def altitude(x):
        observer.date=x
        sun.compute(observer)
        return math.degrees(sun.alt)+18
    for i,r in enumerate(rows):
        day=ephem.Date(r['date'].replace('-','/'))
        low=day-site['lon']/360-1/24
        high=low+2/24
        for _ in range(30):
            a,b=(2*low+high)/3,(low+2*high)/3
            if altitude(a)<altitude(b):high=b
            else:low=a
        low=(low+high)/2

        assert (altitude(low)<0)==exists[i]
        def local(m):
            return (dt.datetime.fromtimestamp(m*60,ZoneInfo(site["zone"])).date()-dates[i]).days
        assert local(r['a'])==0 and local(r['b'])==-1
        r["reduction"]=r["a"]-r["b"]
        r["interval"]=r["b"]-r["prev"]
        r["crossing"]=bool(exists[i])
        if exists[i]:
            high=low+0.25
            for _ in range(32):
                mid=(low+high)/2
                if altitude(mid)<0:low=mid
                else:high=mid
            base=(dates[i]-dt.date(1970,1,1)).days*1440
            jpl=base+hi[i]*1440
            py=base+(high-day)*1440

            r["differenceSeconds"]=round(float(abs(jpl-py)*60),3)
            r["crossingDates"]=[local(jpl),local(py)]
            r["offsetSeconds"]=[round(float((r["b"]-m)*60),3) for m in (jpl,py)]
            r["within60"]=bool(max(abs(jpl-r["b"]),abs(py-r["b"]))<=1)
        for key in ["a","b","prev","next","k","from","to"]:
            del r[key]
for year in years:
    rows=year["rows"]
    year["absent"]=sum(not r["crossing"] for r in rows)
    year["within60"]=sum(r.get("within60",False) for r in rows)
allrows=[r for y in years for r in y["rows"]]
print(len(data),len(allrows),sum(y['absent'] for y in years),sum(y["within60"] for y in years))
print(min(r["interval"] for r in allrows),max(r["reduction"] for r in allrows),max(r.get("differenceSeconds",0) for r in allrows))
print(set(tuple(r.get("crossingDates",[])) for r in allrows))
Path("site/calendar/review/transition-dates.json").write_text(json.dumps(years,ensure_ascii=False,indent=2)+"\n")
