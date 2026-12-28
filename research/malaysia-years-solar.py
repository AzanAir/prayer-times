"""Recompute six daylight and twilight crossings at candidate points, offline."""
import calendar
import datetime as dt
import json
import math
from pathlib import Path
import sys
import ephem

assert ephem.__version__ == '4.2.1'
folder = Path(sys.argv[1])
root = Path(__file__).resolve().parents[1]
zones = json.loads((root / "site/calendar/review/zones.json").read_text())
sun = ephem.Sun()


def crossings(observer, start, isha=18, fajr=18):
    transit = observer.next_transit(sun, start=start)
    observer.date = transit
    sun.compute(observer)
    shadow = math.degrees(math.atan(1 / (1 + 1/math.tan(sun.alt))))

    def event(altitude, pm=False):
        observer.horizon = str(altitude)
        fn = observer.next_setting if pm else observer.previous_rising
        return fn(sun, start=transit, use_center=True)

    raw = (event(-fajr), event(-50/60), transit, event(shadow,True), event(-50/60,True), event(-isha,True))
    assert all(start < a < b < start+1 for a,b in zip(raw,raw[1:]))
    return [(v-start)*1440 + int(i==2) for i,v in enumerate(raw)]


for code,zone,years in [('wly','WLY01',range(2020,2028)),('sgr','SGR01',range(2023,2027)),
                        ('lbn','WLY02',range(2020,2028)),
                        ('KTN01-','KTN01',range(2020,2028)),('KTN02-','KTN02',range(2020,2028)),
                        ('zone2-','SGR02',range(2023,2027)),('zone3-','SGR03',range(2023,2027))]:
    for year in years:
        if zone=='SGR02':
            points = [[3+49/60,100+49/60],[3.59796,101.34873],[3.18654,101.49196]]
        elif zone=='SGR03':
            points = [[3+1/60,101.25],[2.97983,101.577],[2.81765,101.68152]]
        else:
            points = zones[zone]['points'].copy()
        if zone in ('WLY01','SGR01'):
            points.append([2+38/60+5.1/3600,101+37/60+35.6/3600])
        if zone=='WLY01' and year==2027:
            points = [[3.15534,101.61347],[3.19142,101.75872],[2.89906,101.65841],[2.92907,101.73129]]
        observers=[]
        for lat,lon in points:
            o=ephem.Observer()
            o.lat,o.lon=str(lat),str(lon)
            o.pressure=0
            observers.append(o)
        with (folder/f"solar-{code}{year%100}.csv").open('w') as f:
            for i in range(365+calendar.isleap(year)):
                date=dt.datetime(year,1,1)+dt.timedelta(days=i)
                start=ephem.Date(date-dt.timedelta(hours=8))
                daily=zip(*(crossings(o,start,17 if zone.startswith('KTN') else 18) for o in observers))
                values = [round((min if j==1 else max)(v),6) for j,v in enumerate(daily)]
                if zone.startswith('KTN') and year==2020:
                    values.append(round(crossings(observers[0],start,17,19)[0],6))
                print(date.date(),*values,sep=',',file=f)
