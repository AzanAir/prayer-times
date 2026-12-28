"""Private Athens PDF extraction and independent solar crossings for MWL."""
import calendar
import datetime as dt
import hashlib
import json
import math
from pathlib import Path
import re
import sys
from zoneinfo import ZoneInfo
import ephem
import pymupdf

assert ephem.__version__ == '4.2.1'
folder = Path(sys.argv[1])
zone = ZoneInfo("Europe/Athens")
observer = ephem.Observer()
observer.lat, observer.lon, observer.pressure = "37.9833", "23.7333", 0
sun = ephem.Sun()

def solar(day):
    start = dt.datetime.combine(day,dt.time(),zone).astimezone(dt.timezone.utc)
    transit = observer.next_transit(sun,start=ephem.Date(start))
    observer.date = transit
    sun.compute(observer)
    shadow = math.atan(1/(1+1/math.tan(sun.alt)))
    def event(degrees, evening=False):
        observer.horizon = math.radians(degrees)
        search = observer.next_setting if evening else observer.previous_rising
        return search(sun,start=transit,use_center=True)
    def clock(value):
        local = value.datetime().replace(tzinfo=dt.timezone.utc).astimezone(zone)
        assert local.date()==day
        return math.floor(local.hour*60+local.minute+local.second/60+local.microsecond/6e7+0.5)
    return list(map(clock,[event(-18),event(-50/60),transit,event(math.degrees(shadow),True),event(-50/60,True),event(-17,True)]))

def extract(name):
    file=folder/name
    with pymupdf.open(file) as pdf:
        text='\n'.join(p.get_text() for p in pdf)
    clean=' '.join(text.split())
    for item in ['Athens','Muslim World League','Fajr 18.0 degrees, Isha 17.0 degrees',
                 'Hanbali, Maliki, Shafi','37.9833, 23.7333','Daylight Saving Auto',
                 'Fajr Sunrise Dhuhr Asr Maghrib Isha']:
        assert item in clean,(name,item)
    return text,hashlib.sha256(file.read_bytes()).hexdigest()

def minutes(row):
    times=[dt.datetime.strptime(s,'%I:%M %p') for s in row]
    result=[v.hour*60+v.minute for v in times]
    assert len(result)==6 and all(a<b for a,b in zip(result,result[1:]))
    return result

result=[]
for year in (2024,2025,2026):
    text,digest=extract(f'mwl-year{year%100}.pdf')
    dates=re.findall(r'^(January|February|March|April|May|June|July|August|September|October|November|December) '+str(year)+'$',text,re.M)
    assert dates==list(calendar.month_name)[1:],dates
    table=re.findall(r'^(\d{1,2})\n((?:\d\d:\d\d [AP]M\n){6})',text,re.M)
    assert len(table)==365+calendar.isleap(year)
    # January and February share two pages in the older two-column layouts.
    if year in (2024,2025):
        table=table[:27]+table[54:58]+table[27:54]+table[58:]
    rows=[]
    for j,(label,values) in enumerate(table):
        day=dt.date(year,1,1)+dt.timedelta(days=j)
        assert int(label)==day.day,(label,day)
        rows.append([day.isoformat(),minutes(values.splitlines()),solar(day)])
    result.append(dict(year=year,sha256=digest,rows=rows))

text,digest=extract('mwl-athens25.pdf')
assert 'Ramadan 1446' in text and 'March 2025' in text
checks=re.findall(r'^(\d\d)\n(\d{1,2})\n(\w{3})\n((?:\d\d:\d\d [AP]M\n){6})',text,re.M)
assert len(checks)==29
for j,(day,ramadan,weekday,values) in enumerate(checks,1):
    date=dt.date(2025,3,j)
    assert int(day)==j==int(ramadan) and date.strftime('%a')==weekday
    assert result[1]['rows'][58+j][:2]==[date.isoformat(),minutes(values.splitlines())]
result[1]['duplicate']=dict(sha256=digest,days=len(checks))
json.dump(result,sys.stdout)
