"""Banuri Town pp. 3–14. Input is 365 minutes past 12 from the Zawal column, skipping Feb 29."""
import datetime as dt
import collections
import json
import pathlib
import sys
import ephem

def score(values):
    return dict(observed=len(values), exact=values.count(0), within=sum(abs(x)<=1 for x in values),
                differences=dict(sorted(collections.Counter(values).items())))

minutes=json.loads(pathlib.Path(sys.argv[1]).read_text())
records=[json.loads(line) for line in pathlib.Path(sys.argv[2]).read_text().splitlines()]
assert len(records)==len(minutes)==365
observer=ephem.Observer()
observer.lat,observer.lon='24.8608','67.0104'
observer.pressure=0
sun=ephem.Sun()
library,physical,control=[],[],[]
for i,(minute,r) in enumerate(zip(minutes,records)):
    day=dt.date(2026,1,1)+dt.timedelta(days=i)
    assert r['date']==day.isoformat() and r['id']=='VSUY9' and r['tz']=='Asia/Karachi'
    assert r['diff'][2] is None and (r['lat'],r['lon'])==(24.8608,67.0104)
    assert isinstance(minute,int) and 0<=minute<60
    observer.date=day.strftime('%Y/%m/%d')
    instant=observer.next_transit(sun).datetime()
    assert instant.date()==day
    transit=round((instant-dt.datetime.combine(day,dt.time())).total_seconds()/60)+300
    noon=r['utc'][2]+300
    library.append(noon-720-minute)
    physical.append(transit-720-minute)
    control.append(noon-transit)
result=dict(ephem=ephem.__version__,zawalVsLibrary=score(library),zawalVsTransit=score(physical),libraryMinusTransit=score(control))
pathlib.Path('site/calendar/review/karachi-transit.json').write_text(json.dumps(result,indent=2)+'\n')
print(result)
