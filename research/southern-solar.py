"""Independent, airless local horizon, transit, shadow and twilight checks."""
import sys
from pathlib import Path
import ephem
import datetime as dt
import math
import json

assert ephem.__version__=='4.2.1'
root=Path(__file__).resolve().parents[2]
catalog=json.loads((root/'location-catalog/locations.json').read_text())
sun=ephem.Sun()
o=ephem.Observer()
o.pressure=0
for point in catalog:
    if point['latitude']>=-48:
        continue
    o.lat,o.lon=str(point['latitude']),str(point['longitude'])
    for j in range(4383 if "--extended" in sys.argv else 1461):
        date=dt.date(2025,1,1)+dt.timedelta(days=j)
        start=ephem.Date(date.strftime('%Y/%m/%d'))
        transit=o.next_transit(sun,start=start-point['longitude']/360)
        o.date=transit
        sun.compute(o)
        shadow=math.degrees(math.atan(1/(1+1/math.tan(sun.alt))))
        def crossing(alt,evening=False,margin=0):
            o.horizon=math.radians(alt)
            try:
                clock=(o.next_setting if evening else o.previous_rising)(sun,start=transit,use_center=True)
            except (ephem.AlwaysUpError,ephem.NeverUpError):
                return ''
            if abs(clock-transit)>0.51:
                return ''
            return round((clock-start)*1440+margin,6)
        print(point['id'],date,crossing(-18),crossing(-.833,False,-7),round((transit-start)*1440+5,6),
              crossing(shadow,True,4),crossing(-.833,True,7),crossing(-17,True),sep=',')
