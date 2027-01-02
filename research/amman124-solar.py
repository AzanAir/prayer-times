from pathlib import Path
import ephem,json
from datetime import datetime,timezone
from zoneinfo import ZoneInfo
assert ephem.__version__=="4.2.1"
folder=Path('test-data/private/swarm/amman124')
def rise(date,latitude,longitude):
 ob=ephem.Observer()
 ob.lat,ob.lon=latitude,longitude
 ob.pressure=0
 ob.date=date
 ob.horizon='-0:50'
 local=ob.next_rising(ephem.Sun(),use_center=True).datetime().replace(tzinfo=timezone.utc).astimezone(ZoneInfo('Asia/Amman'))
 assert local.date().isoformat()==date
 return round((local-datetime.fromisoformat(date).replace(tzinfo=local.tzinfo)).total_seconds()/60)
data={d:[rise(d,'31.95522','35.94503'),rise(d,'31.98333','35.98333')] for d,*_ in json.loads((folder/'calendar.json').read_text())}
(folder/'solar.json').write_text(json.dumps(data))
