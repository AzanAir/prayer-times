"""Private INM controls and independent apparent centre crossings, PyEphem 4.2.1."""
from pathlib import Path
import datetime as dt
import ephem
import json
import math
import sys

assert ephem.__version__ == '4.2.1'
root=Path(sys.argv[1])
observer=ephem.Observer()
observer.pressure=0
sun=ephem.Sun()
def minutes(clock):
    time=dt.datetime.strptime(clock,'%H:%M')
    return time.hour*60+time.minute

def control(site,gov,point,lat,lon,height,folder,date,group):
    p,s=[json.loads((root/folder/f'{point}-{date}-{key}.json').read_text())['data']
         for key in ('prayer','solar')]
    for r in p,s:
        assert r['active'] and r['date']==date+' 00:00'
        assert (r['gouvernorat']['id'],r['delegation']['id'])==(gov,point)
        assert (float(r['lat']),float(r['lng']))==(lat,lon)
    refs=list(map(minutes,(p['sobh'],s['lever'],p['dhohr'],p['aser'],p['magreb'],p['isha'])))
    assert all(x<y for x,y in zip(refs,refs[1:]))
    observer.lat,observer.lon=str(lat),str(lon)
    start=ephem.Date(date.replace('-','/'))
    transit=observer.next_transit(sun,start=start)
    observer.date=transit
    sun.compute(observer)
    shadow=math.atan(1/(1+1/math.tan(sun.alt)))
    dip=math.acos(6371000/(6371000+height))
    def crossing(angle,evening,apply):
        observer.horizon=-math.radians(angle)-(dip if apply else 0)
        search=observer.next_setting if evening else observer.previous_rising
        return search(sun,start=transit,use_center=True)
    def model(mode):
        both=mode=='all' or (mode=='local' and (site!='kairouan' or date.startswith('2025')))
        values=[crossing(18,False,both),crossing(50/60,False,both or mode=='riseSet'),
                transit,crossing(-math.degrees(shadow),True,False),
                crossing(50/60,True,True),crossing(18,True,both)]
        return [round((v-start)*1440)+60+n for v,n in zip(values,[0,0,7,0,2,0])]
    return dict(site=site,date=date,group=group,refs=refs,margin=refs[4]-minutes(s['coucher']),
                local=model('local'),evening=model('evening'),riseSet=model('riseSet'),all=model('all'))

rows=[]
for station in [('gafsa',365,638,34.421,8.787,314),('kairouan',357,630,35.677,10.097,68),
                ('bizerte',361,634,37.276,9.873,3)]:
    seasons=['03-20','06-21','09-23','12-21']
    for md in seasons:
        rows.append(control(*station,'inm','2026-'+md,'original'))
    if station[0]=='gafsa':
        for month in (1,4,7,10):
            rows.append(control(*station,'gafsa',f'2026-{month:02}-15','prior'))
        dates=[f'{y}-{m:02}-15' for y in (2025,2026) for m in (2,5,8,11)]
    else:
        dates=['2025-'+md for md in seasons]
    for date in dates:
        rows.append(control(*station,'tnyears',date,'new'))
    if station[0]=='kairouan':
        for y in (2025,2026):
            for m in (1,7):
                rows.append(control(*station,'tnyears',f'{y}-{m:02}-15','verify'))
assert len(set((r['site'],r['date']) for r in rows))==len(rows)==36
json.dump(rows,sys.stdout)
