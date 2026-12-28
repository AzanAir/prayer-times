"""Airless centre before/after solar transit, using each archived Isha angle."""
import datetime as dt
import json, zoneinfo
from pathlib import Path
import ephem

assert ephem.__version__=='4.2.1'
root=Path(__file__).resolve().parents[1]
sample=json.loads((root/'site/calendar/review/asia-oceania-solar.json').read_text())
points={r['id']:r for r in json.loads((root.parent/'location-catalog/locations.json').read_text())}
sun=ephem.Sun()
for site in sample:
    key=site['id']
    p=points[key]
    obs=ephem.Observer()
    obs.lat,obs.lon,obs.pressure=str(p['latitude']),str(p['longitude']),0
    zone=zoneinfo.ZoneInfo(p['timezone'])
    for i in range(365):
        date=dt.date(2027,1,1)+dt.timedelta(days=i)
        start=ephem.Date(date.timetuple()[:3])
        # Meridian transit on the civil day, including eastern date-line zones.
        target=dt.datetime.combine(date,dt.time(12),zone)
        base=ephem.Date(target.astimezone(dt.timezone.utc).replace(tzinfo=None))
        noon=obs.next_transit(sun,start=base-.45)
        assert abs(noon-base)<.25
        row=[key,date]
        for angle,method in [(18,obs.previous_rising),(site['angle'],obs.next_setting)]:
            obs.horizon=str(-angle)
            try:
                instant=method(sun,start=noon,use_center=True)
                row.append(round((instant-start)*1440,7) if abs(instant-noon)<.501 else '')
            except (ephem.AlwaysUpError,ephem.NeverUpError):
                row.append('')
        print(*row,sep=',')
