"""Independent Dhuhr-only test. Fixed parameters from the two publishers' notes on page 13."""
import ephem,json,datetime as dt
from pathlib import Path
assert ephem.__version__=='4.2.1'
folder=Path('test-data/private/swarm/karachi125')
out={}
for name,lat,lon,start,delay in [('karachi','24:53:41','67:03:41',2008,28),('rawalpindi-and-islamabad','33:38:39','73:04:12',2010,32)]:
 ob=ephem.Observer()
 ob.lat,ob.lon=lat,lon
 ob.pressure=0
 sun=ephem.Sun()
 d=dt.date(start,1,1)
 series={}
 while d.year<start+26:
  ob.date=d.isoformat()
  t=ob.next_transit(sun).datetime()
  assert t.date()==d
  sec=(t-dt.datetime.combine(d,dt.time())).total_seconds()+18000
  series.setdefault(d.isoformat()[5:],[]).append(sec)
  d+=dt.timedelta(days=1)
 out[name]={k:round(max(v)+delay,3) for k,v in series.items()}
(folder/'forecast.json').write_text(json.dumps(out)+'\n')
