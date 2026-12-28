"""Independent PyEphem one-shadow solutions, from transit to descending Sun."""
import datetime as dt,ephem,math
assert ephem.__version__=="4.2.1"
site=ephem.Observer()
site.lat,site.lon="1.28967","103.85007"
sun=ephem.Sun()
for i in range(1826):
    date=dt.date(2023,1,1)+dt.timedelta(days=i)
    start=ephem.Date(date.isoformat().replace("-","/"))
    site.date=start
    noon=site.next_transit(sun)
    def elevation(time):
        site.date=time
        sun.compute(site)
        return float(sun.alt)
    times=[]
    for site.pressure,site.temp in [(0,15),(1010,10),(1010,30)]:
        angle=math.atan(1/(1+1/math.tan(elevation(noon))))
        lo,hi=noon,noon+.25
        assert elevation(lo)>angle>elevation(hi)
        for _ in range(26):
            mid=(lo+hi)/2
            if elevation(mid)>angle:lo=mid
            else:hi=mid
        times.append(round((hi-start)*1440+480,7))
    print(date,*times,sep=",")
