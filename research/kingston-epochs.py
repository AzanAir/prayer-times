"""Kingston. Independent evaluation of frozen solar coordinates versus moving crossings."""
import datetime as dt
import math
import csv
import json
from pathlib import Path
import sys
import zoneinfo
import ephem
assert ephem.__version__=='4.2.1'
folder,archive=map(Path,sys.argv[1:3])
town=zoneinfo.ZoneInfo("America/Toronto")
def minutes(s):
    h,m=map(int,s.split(':'))
    return 60*h+m
def west(date):
    return int(-dt.datetime.fromisoformat(date+'T12:00').replace(tzinfo=town).utcoffset().total_seconds()/60)
clocks={}
for name in ['kingston','kingston-extra','kingston-control','kingston-hold','king22','king-may']:
    for row in csv.reader((folder/(name+'.csv')).open()):
        date=row[0]
        assert date not in clocks
        clocks[date]=[minutes(row[2 if name=='king22' else 1])+west(date)]
for line in archive.read_text().splitlines():
    d=json.loads(line)
    assert d['date'] not in clocks
    clocks[d['date']]=[d['utc'][i]-d['diff'][i] for i in [0,1,2,4,5]]
assert len(clocks)==912
J={date:float(x) for path in ['j22','kingston-jpl'] for date,x in csv.reader((folder/(path+'.csv')).open())}
obs=ephem.Observer()
obs.lat='44.28452'
obs.lon='-76.54206'
obs.pressure=0
sun=ephem.Sun()
def frozen(start,t):
    obs.date=start+t/1440
    sun.compute(obs)
    noon=t-(float(obs.sidereal_time())-sun.ra)*720/math.pi
    noon=(noon-300)%1440+300
    def arc(deg):
        return math.degrees(math.acos((math.sin(math.radians(-deg))-math.sin(obs.lat)*math.sin(sun.dec))/(math.cos(obs.lat)*math.cos(sun.dec))))*4
    a,b=arc(15),arc(50/60)
    return [noon-a,noon-b,noon,noon+b,noon+a]
def runs(date,lag=False):
    start=ephem.Date(date.replace('-','/'))
    if lag and west(date)==240:start-=1
    transit=1440*(obs.next_transit(sun,start=start)-start)
    def edge(angle,am):
        obs.horizon=str(-angle)
        return 1440*((obs.previous_rising if am else obs.next_setting)(sun,start=start+transit/1440,use_center=True)-start)
    moving=[edge(15,True),edge(50/60,True),transit,edge(50/60,False),edge(15,False)]
    yield 'moving',moving
    yield 'reflected',[2*transit-moving[-1],*moving[1:]]
    for key,t in [('start',0),('utcNoon',720),('noon',transit),('end',1440),('evening',moving[-1]),('midnight',1440+west(date))]:
        yield key,frozen(start,t)

data={}
for date,row in sorted(clocks.items()):
    year=date[:4]
    for lag in [False,True]:
        for model,events in runs(date,lag):
            for mode in ['nearest','up']:
                m=model+('-lag' if lag else '')+'-'+mode
                result=data.setdefault(year,{}).setdefault(m,{'events':[[0]*3 for _ in row],'over':0,'max':0})
                for i,(ref,t) in enumerate(zip(row,events)):
                    value=math.floor(t+.5) if mode=='nearest' else math.ceil(t)
                    d=abs(ref-value)
                    a=result['events'][i]
                    a[0]+=1;a[1]+=int(d==0);a[2]+=int(d<=1)
                    if i==0:
                        s=round(abs(value-J[date])*60,3)
                        result['over']+=int(s>60)
                        result['max']=max(result['max'],s)

out=Path(__file__).resolve().parents[1]/"site/calendar/review/kingston-epochs.json"
assert [data[y]["moving-nearest"]["events"][0][0] for y in sorted(data)]==[59,184,304,365]
out.write_text(json.dumps(data)+"\n")
