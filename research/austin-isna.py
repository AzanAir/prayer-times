"""Private extraction of ICGA sheets plus independent JPL checks."""
import calendar
import ephem
import datetime as dt
import hashlib
import json
from pathlib import Path
import re
import sys
import numpy as np
import pymupdf
from skyfield.api import load, load_file, wgs84
from zoneinfo import ZoneInfo

folder=Path(sys.argv[1])
kernel=Path(sys.argv[2])
assert hashlib.sha256(kernel.read_bytes()).hexdigest()=='a20a7139da04cbc462454634918e9a9ca69127044e2cc9d4f9c16e238d2deedc'
eph=load_file(kernel)
ts=load.timescale(builtin=True)
year = int(sys.argv[3]) if len(sys.argv)>3 else 2025
assert year in (2024,2025)
dates=[dt.date(year,1,1)+dt.timedelta(days=i) for i in range(365+calendar.isleap(year))]
start=ts.utc(*zip(*[(d.year,d.month,d.day) for d in dates]))
zone=ZoneInfo('America/Chicago')
observer=eph['earth']+wgs84.latlon(30.1678,-97.8225)
def position(t):
    return observer.at(start+t).observe(eph['sun']).apparent()
def solve(lo,hi,fn):
    lo=np.broadcast_to(lo,(len(dates),))
    hi=np.broadcast_to(hi,(len(dates),))
    assert np.all(fn(lo)<0) and np.all(fn(hi)>0)
    for _ in range(26):
        mid=(lo+hi)/2
        before=fn(mid)<0
        lo,hi=np.where(before,mid,lo),np.where(before,hi,mid)
    return (lo+hi)/2
def crossing(h,sign):
    return solve(.3 if sign>0 else noon, noon if sign>0 else 1.25,
                 lambda t:sign*(position(t).altaz()[0].degrees-h))
noon=solve(.65,.85,lambda t:position(t).hadec()[0].hours)
shadow=np.degrees(np.arctan(1/(1+1/np.tan(position(noon).altaz()[0].radians))))
events=np.column_stack([crossing(-15,1),crossing(-50/60,1),noon,crossing(shadow,-1),crossing(-50/60,-1),crossing(-15,-1)])*1440
def minute(clock):
    time=dt.datetime.strptime(clock,'%I:%M %p')
    return time.hour*60+time.minute
site=ephem.Observer()
site.lat,site.lon='30.1678','-97.8225'
site.pressure=0
site.horizon='-15'
sheets=[]
for month in range(1,13):
    file=folder/f'austin{month:02}.pdf'
    if year==2024:
        file=folder/(calendar.month_abbr[month].lower()+'24.pdf')
        if not file.exists():
            continue
    with pymupdf.open(file) as pdf:
        text=' '.join((' '.join(p.get_text() for p in pdf)).split())
    for phrase in ['Monthly Prayer Times in Austin',calendar.month_name[month]+' '+str(year),
                   'Fajr Sunrise Dhuhr Asr Maghrib Isha','Islamic Society of North America',
                   'Fajr 15.0 degrees, Isha 15.0 degrees','Hanbali, Maliki, Shafi','Daylight Saving Auto']:
        assert phrase in text,(file,phrase)
    printed='30.1678, -97.8225' in text
    assert printed or text.endswith('Latitude/Longitude'),(file,text[-120:])
    table=re.findall(r'\b(\d{2}) \d{1,2} (\w{3}) ((?:\d\d:\d\d [AP]M ){6})',text)
    assert len(table)==calendar.monthrange(year,month)[1],(file,len(table))
    rows=[]
    for j,(day,weekday,values) in enumerate(table,1):
        date=dt.date(year,month,j)
        assert j==int(day) and date.strftime('%a')==weekday
        west=-dt.datetime.combine(date,dt.time(12),zone).utcoffset().total_seconds()/60
        times=[minute(c) for c in re.findall(r'\d\d:\d\d [AP]M',values)]
        assert len(times)==6 and all(a<b for a,b in zip(times,times[1:]))
        solar=(events[date.timetuple().tm_yday-1]-west).round(6).tolist()
        midnight=ephem.Date(date.timetuple()[:3])
        rise=site.next_rising(ephem.Sun(), start=midnight, use_center=True)
        rows.append([date.isoformat(),times,solar,round((rise-midnight)*1440-west,6)])
    sheets.append(dict(month=month,printed=printed,sha256=hashlib.sha256(file.read_bytes()).hexdigest(),rows=rows))
json.dump(sheets,sys.stdout)
