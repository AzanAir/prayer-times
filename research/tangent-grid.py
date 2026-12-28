"""Generate synthetic airless dawn and nightfall controls near the lower culmination."""
import datetime as dt
import math
import ephem
assert ephem.__version__ == "4.2.1"
epoch = ephem.Date("1970/1/1")
o = ephem.Observer()
o.pressure = 0
sun = ephem.Sun()

def altitude(day):
    o.date = epoch + day
    sun.compute(o)
    return math.degrees(sun.alt)

def minimum(day):
    t = day
    for minutes in (30,3,.3):
        h = minutes/1440
        a,b,c = altitude(t-h),altitude(t),altitude(t+h)
        if a+c-2*b > 0:
            t += h*(a-c)/(2*(a+c-2*b))
    return t, -altitude(t)

for year in range(2025,2037):
    for month in (1,2,4,5,6,7,8,10,11,12):
        day=(dt.date(year,month,15)-dt.date(1970,1,1)).days
        for lon in (-175,-90,0,90,175):
            o.lon=str(lon)
            for evening,angle in enumerate([18,17]):
                mid=day+evening-lon/360
                o.lat="0"
                altitude(mid)
                sign=1 if sun.dec>0 else -1
                lat=sign*(90-angle-abs(math.degrees(sun.dec)))
                for _ in range(2):
                    o.lat=str(lat)
                    _,depth=minimum(mid)
                    lat+=sign*(depth-angle)
                for seconds in (-35,-5,-1.5,-.5,.5,1.5,5,35):
                    target=lat-sign*seconds/3600
                    o.lat=str(target)
                    a,depth=minimum(mid)
                    b=a+(-.3 if evening else .3)
                    assert abs((depth-angle)*3600-seconds)<.1
                    if depth>angle:
                        assert altitude(b)>-angle
                        for _ in range(20):
                            t=(a+b)/2
                            if altitude(t)<-angle:a=t
                            else:b=t
                    print(day,target,lon,evening,depth,(a+b)*720 if depth>angle else "",sep=",")
