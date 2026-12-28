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
out=[]
for site in json.loads(Path(sys.argv[2]).read_text()):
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
    report=dict(id=site['id'],year=site['year'],start=rows[0]['date'],days=len(rows),direct=0,
                maxSeconds=0,prior=0,minGap=1440,peakGap=0,base=0,pre=0,joint=0,candidate=0)
    for i,r in enumerate(rows):
        day=ephem.Date(r['date'].replace('-','/'))
        low=day-site['lon']/360-1/24
        high=low+2/24
        for _ in range(30):
            a,b=(2*low+high)/3,(low+2*high)/3
            if altitude(a)<altitude(b):high=b
            else:low=a
        low=(low+high)/2
        assert (altitude(low)<0)==exists[i]==(r['status']=='crossing')
        assert r['prev']<r['candidate']<r['rise']
        if not exists[i]:
            assert r['candidate']==r['joint']
            continue
        high=low+0.25
        for _ in range(32):
            mid=(low+high)/2
            if altitude(mid)<0:low=mid
            else:high=mid
        base=(dates[i]-dt.date(1970,1,1)).days*1440
        jpl=base+hi[i]*1440
        py=base+(high-day)*1440
        report['maxSeconds']=max(report['maxSeconds'],round(float(abs(jpl-py)*60),3))
        report['direct']+=1
        report['prior']+=int(dt.datetime.fromtimestamp(r['candidate']*60,ZoneInfo(site['zone'])).date()<dates[i])
        report['minGap']=min(report['minGap'],r['candidate']-r['prev'])
        report['peakGap']=max(report['peakGap'],abs(r['joint']-r['candidate']))
        for key in ['base','pre','joint','candidate']:
            report[key]+=int(max(abs(jpl-r[key]),abs(py-r[key]))<=1)
    out.append(report)
    print(report)
Path('site/calendar/review/combined-conflicts.json').write_text(json.dumps(out,indent=2)+'\n')
