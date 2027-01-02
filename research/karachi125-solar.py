"""Independent apparent transit at the printed point, in fixed UTC+5."""
import datetime as dt,json,ephem
from pathlib import Path
assert ephem.__version__=='4.2.1'
ob=ephem.Observer()
ob.lat,ob.lon='24:53:41','67:03:41'
ob.pressure=0
sun=ephem.Sun()
d=dt.date(2008,1,1)
rows={}
while d.year<=2033:
 ob.date=d.isoformat()
 t=ob.next_transit(sun).datetime()
 assert t.date()==d
 rows[d.isoformat()]=round((t-dt.datetime.combine(d,dt.time())).total_seconds()+18000,3)
 d+=dt.timedelta(days=1)
Path('test-data/private/swarm/karachi125/transit.json').write_text(json.dumps(rows)+'\n')
