"""Independent topocentric sunset check for the Doha rounding experiment."""
import datetime as dt
import sys
import ephem

assert ephem.__version__ == '4.2.1'
observer = ephem.Observer()
observer.pressure = 0
observer.horizon = '-0:50'
sun = ephem.Sun()
for line in sys.stdin:
    day = dt.date.fromisoformat(line.split(',')[0])
    start = dt.datetime.combine(day,dt.time())
    values = []
    for observer.lat,observer.lon in [('25.251557','51.564826'),('25.2856','51.5264'),('25.28545','51.53096')]:
        event = observer.next_setting(sun,start=ephem.Date(start),use_center=True)
        values.append((event.datetime()-start).total_seconds()/60+180)
    print(day,*values,sep=',')
