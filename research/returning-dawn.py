"""Airless apparent solar centre. Search the local solar minimum, then the rising branch."""
import datetime as dt
import ephem
import json
import math
from pathlib import Path
import sys
from zoneinfo import ZoneInfo
assert ephem.__version__=='4.2.1'
observer=ephem.Observer()
observer.pressure=0
sun=ephem.Sun()
epoch=ephem.Date('1970/1/1')

def altitude(t):
    observer.date=t
    sun.compute(observer)
    return math.degrees(sun.alt)

def physical(date,longitude):
    midnight=ephem.Date(date.replace('-','/'))-longitude/360
    lo,hi=midnight-1/24,midnight+1/24
    for _ in range(32):
        a,b=(2*lo+hi)/3,(lo+2*hi)/3
        if altitude(a)<altitude(b):
            hi=b
        else:
            lo=a
    lo=(lo+hi)/2
    depth=-altitude(lo)
    if depth<18:
        return depth,None
    hi=lo+0.45
    assert altitude(hi)>-18
    for _ in range(32):
        mid=(lo+hi)/2
        if altitude(mid)<-18:
            lo=mid
        else:
            hi=mid
    return depth,((lo+hi)/2-epoch)*1440

if sys.argv[1:] == ['--catalog']:
    catalog=json.loads((Path(__file__).resolve().parents[2]/'location-catalog/locations.json').read_text())
    for date in ['2027-03-20','2027-06-21','2027-09-23','2027-12-22']:
     for p in catalog:
        observer.lat,observer.lon=str(p['latitude']),str(p['longitude'])
        start=dt.datetime.fromisoformat(date).replace(tzinfo=dt.timezone.utc)
        transit=(start+dt.timedelta(minutes=round(720-4*p['longitude']))).astimezone(ZoneInfo(p['timezone']))
        day=start.date()-(transit.date()-start.date())
        dep,t=physical(day.isoformat(),p['longitude'])
        print(p['id'],date,day,dep,t,sep=',')
    sys.exit(0)

out=[]
for line in Path(sys.argv[1]).read_text().splitlines():
    p=json.loads(line)
    observer.lat,observer.lon=str(p['lat']),str(p['lon'])
    zone=ZoneInfo(p['zone'])
    def clock(m):
        return dt.datetime.fromtimestamp(math.floor(m+0.5)*60,zone)
    r=dict(id=p['id'],year=int(p['changes'][0]['date'][:4]),days=len(p['changes']),direct=0,
           priorDate=0,base=[0]*3,trial=[0]*3,loss=[0]*3,edges=[])
    for j,d in enumerate(p['changes']):
        depth,t=physical(d['date'],p['lon'])
        if j<2:
            r['edges'].append(dict(date=d['date'],depth=round(depth,6),clock=clock(t).isoformat() if t else None,
                                   trial=clock(d['trial']).isoformat()))
        if j==0 or t is None:
            continue
        r['direct']+=1
        r['priorDate']+=clock(t).date().isoformat()<d['date']
        for k in range(3):
            a=abs(d['base']-t)<=k+1
            b=abs(d['trial']-t)<=k+1
            r['base'][k]+=a
            r['trial'][k]+=b
            r['loss'][k]+=a and not b
    out.append(r)
assert sum(r['days'] for r in out)==836
target=Path(__file__).resolve().parents[1]/'site/calendar/review/returning-dawn.json'
target.write_text(json.dumps(out,separators=(',',':'))+'\n')
