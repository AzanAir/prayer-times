"""Centre-of-Sun crossings at the study points, not fitted to printed times."""
import json
import datetime
import ephem
from pathlib import Path

assert ephem.__version__ == '4.2.1'
here = Path(__file__).resolve().parent
districts = {d["area"]:d["points"] for d in json.loads((here/"selangor-2027.json").read_text())}
legacy = json.loads((here.parent/"site/calendar/review/zones.json").read_text())
areas = {k:v['points']+[[2+38/60+5.1/3600,101+37/60+35.6/3600]] for k,v in legacy.items() if k in ['SGR01','WLY01']}
areas["SGR02"] = [[3+49/60,100+49/60],districts['sabak-bernam'][1],districts['kuala-selangor'][1]]
areas["SGR03"] = [[3+1/60,101+15/60],districts['klang'][1],districts['kuala-langat'][1]]
districts["WLY01"] = [[3.15534,101.61347],[3.19142,101.75872],[2.89906,101.65841],[2.92907,101.73129]]

sun=ephem.Sun()
for year in (2025,2026,2027):
    for name,points in (districts if year == 2027 else areas).items():
        observers=[]
        for lat,lon in points:
            o=ephem.Observer()
            o.lat,o.lon=str(lat),str(lon)
            o.pressure=0
            o.horizon="-18"
            observers.append(o)
        for day in range(365):
            date=datetime.date(year,1,1)+datetime.timedelta(days=day)
            start=ephem.Date(datetime.datetime.fromisoformat(str(date))-datetime.timedelta(hours=8))
            latest=max(o.next_rising(sun,start=start,use_center=True) for o in observers)
            print(name,date,round((latest-start)*86400,4),sep=",")
