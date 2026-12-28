"""Sensitivity only. Use SAT 2016, PDF p.154 elevations, never infer heights from residuals."""
import csv
import ephem
import json
import math
from pathlib import Path
import sys

assert ephem.__version__ == '4.2.1'
heights = {'Tunis':4,'Sfax':23,'Bizerte':3,'Kairouan':68,'Sousse':3,'Gabès':5,'Gafsa':314}
# Raoued is absent from that table. Retain its sea-level result in every model.
def counters():
    return [[0]*5 for _ in range(4)]

study = dict(sea=counters(), riseSet=counters(), allFour=counters(), geometric=counters())
by_place = {}
obs = ephem.Observer()
obs.pressure = 0
sun = ephem.Sun()
def control(folder):
    for month in ('01','04','07','10'):
        date = '2026-'+month+'-15'
        p,s = [json.loads((folder/f'638-{date}-{k}.json').read_text())['data'] for k in ('prayer','solar')]
        for v in (p,s):
            assert v['active'] and v['date'] == date+' 00:00'
            assert v['gouvernorat']['id'] == 365 and v['delegation']['id'] == 638
            assert float(v['lat']) == 34.421 and float(v['lng']) == 8.787
        yield [date,p['sobh'],s['lever'],p['dhohr'],p['aser'],p['magreb'],p['isha'],
               'INM Gafsa',p['lat'],p['lng'],'Africa/Tunis']

holdout = len(sys.argv)>2 and sys.argv[2]=='control'
rows = control(Path(sys.argv[1])) if holdout else csv.reader(Path(sys.argv[1]).open())
for date,fajr,rise,_,_,maghrib,isha,site,lat,lon,tz in rows:
    if rise == '-':
        continue
    name = site.removeprefix('INM ')
    h = heights.get(name,0)
    assert h or name == 'Raoued'
    city = by_place.setdefault(name, {k:counters() for k in study})
    obs.lat,obs.lon = lat,lon
    start = ephem.Date(date.replace('-', '/'))
    transit = obs.next_transit(sun,start=start)
    for i,clock in enumerate([fajr,rise,maghrib,isha]):
        target = int(clock[:2])*60+int(clock[-2:])
        cross = obs.previous_rising if i < 2 else obs.next_setting
        for model,events in study.items():
            dip = 1.75*math.sqrt(h)/60
            if model == 'sea' or (model == 'riseSet' and i in (0,3)):
                dip = 0
            if model == 'geometric':
                dip = math.degrees(math.acos(6371000/(6371000+h)))
            obs.horizon = str(-((18 if i in (0,3) else 50/60)+dip))
            event = cross(sun,start=transit,use_center=True)
            estimate = round((event-start)*1440)+60+(2 if i==2 else 0)
            d = abs(estimate-target)
            if model == 'sea':
                original = d
            for j,flag in enumerate([True,d==0,d<=1,original==0 and d>0,original<=1 and d>1]):
                events[i][j] += int(flag)
                city[model][i][j] += int(flag)
print(study)
assert all(n==(4 if holdout else 40) for events in study.values() for n,*_ in events)
path = Path(__file__).resolve().parents[1]/'site/calendar/review/tunisia-horizon.json'
if holdout:
    path = path.with_name('gafsa-control.json')
path.write_text(json.dumps(dict(heights=heights,models=study,places=by_place))+'\n')
