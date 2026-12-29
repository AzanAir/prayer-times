"""Private 2027 ESA Cairo monthly extracts and independent airless geometry."""
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo
from calendar import monthrange
from hashlib import sha256
import ephem, html, json, math, re
assert ephem.__version__=='4.2.1'
folder=Path('test-data/private/swarm/season45')
observer=ephem.Observer()
observer.lat,observer.lon='30.079694','31.323437'
observer.pressure=0
zone=ZoneInfo('Africa/Cairo')
sun=ephem.Sun()
def clock(value):
    h,m,marker=re.fullmatch(r'(\d{1,2}):(\d{1,2})\s+([صم])',value).groups()
    assert 1<=int(h)<=12 and int(m)<60
    return (int(h)%12+12*(marker=='م'))*60+int(m)
def solar(date):
    start=datetime.fromisoformat(date)
    observer.date=noon=observer.next_transit(sun,start=ephem.Date(start))
    sun.compute(observer)
    shadow=math.atan(1/(1+1/math.tan(sun.alt)))
    def event(angle,descending):
        observer.horizon=angle
        method=observer.next_setting if descending else observer.previous_rising
        return method(sun,start=noon,use_center=True)
    times=[event('-19:30',False),event('-0:50',False),noon,event(shadow,True),event('-0:50',True),event('-17:30',True)]
    result=[]
    for stamp in times:
        local=stamp.datetime().replace(tzinfo=timezone.utc).astimezone(zone)
        expected=180 if '2027-04-30'<=date<='2027-10-28' else 120
        assert local.date().isoformat()==date and local.utcoffset()==timedelta(minutes=expected)
        result.append(round((local.replace(tzinfo=None)-start).total_seconds()/60,6))
    return result
rows=[]
for month in range(1,13):
    p=folder/('july.html' if month==7 else f'cairo{month}.html')
    body=p.read_text()
    table=re.findall(r'<tr\b[^>]*>(.*?)</tr>',body,re.S|re.I)
    assert len(table)==monthrange(2027,month)[1]+1,(month,len(table))
    assert re.findall('>([^<>]+)</b>',table[0])[-6:]==['فجر','شروق','ظهر','عصر','مغرب','عشاء'],table[0][:600]
    for day,line in enumerate(table[1:],1):
        values=[html.unescape(re.sub('<[^>]+>','',s)).strip() for s in re.findall('<td[^>]*>(.*?)</td>',line,re.S|re.I)]
        date=f'2027-{month:02}-{day:02}'
        assert len(values)==9 and values[:2]==['القاهرة',date],values
        starts=list(map(clock,values[3:]))
        assert starts==sorted(starts)
        rows.append([date,starts,solar(date)])
assert len(rows)==365,len(rows)
text=json.dumps(rows,separators=(',',':'))+'\n'
(folder/'season.json').write_text(text)
print(len(rows),sha256(text.encode()).hexdigest())
