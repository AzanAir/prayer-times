"""Airless solar centre with conventional sunrise depression plus geometric dip."""
import csv
import datetime as dt
import math
import sys
import ephem
from zoneinfo import ZoneInfo
assert ephem.__version__=='4.2.1'
zone=ZoneInfo('Asia/Amman')
dates=set()
for path in sys.argv[1:4]:
    with open(path) as f:
        dates.update(row[0] for row in csv.reader(f))
assert len(dates)==70
def rise(date,latitude,longitude,height):
    start=dt.datetime.fromisoformat(date).replace(tzinfo=zone).astimezone(dt.timezone.utc)
    obs=ephem.Observer()
    obs.lat,obs.lon,obs.pressure=str(latitude),str(longitude),0
    # Spherical unobstructed horizon. Actual intervening terrain is unknown.
    dip=math.acos(6371000/(6371000+height))
    obs.horizon=-math.radians(50/60)-dip
    utc=obs.next_rising(ephem.Sun(),start=ephem.Date(start),use_center=True)
    t=utc.datetime().replace(tzinfo=dt.timezone.utc).astimezone(zone)
    assert t.date().isoformat()==date
    return round(t.hour*60+t.minute+t.second/60+t.microsecond/6e7,6)
for date in sorted(dates):
    print(date,rise(date,31.98333,35.98333,0),rise(date,31.98333,35.98333,752),
          rise(date,31+58/60+21.73194/3600,35+59/60+29.658/3600,779),sep=',')

# Optional fourth input. Keep the catalogue point fixed, varying only height.
if len(sys.argv)==5:
    with open(sys.argv[4]) as f:
        for place,date,*_ in csv.reader(f):
            lat,lon,height={'CKM7B':(32.55556,35.85,620),'X7EGJ':(29.52667,35.00778,10)}[place]
            print(place+'@'+date,rise(date,lat,lon,0),rise(date,lat,lon,height),sep=',')
