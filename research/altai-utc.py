"""Reproduce the 2026 ZMAT UTC table independently of civil-zone labels."""
from pathlib import Path
import calendar
import datetime as dt
import hashlib
import json
import math
import re
import sys
import ephem

assert ephem.__version__ == '4.2.1'
data = Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(data).hexdigest() == '97c759dd1c301407bea5a123778cb823270403d41dea5b90b5b8605b58b80b99'
html = data.decode()
assert re.search(r'ZMAT</td>[^<]*<td[^>]*><p[^>]*>GOBI-ALTAI/ Altai</p></td>\s*<td[^>]*>\+7', html)
tables = html.split('ZMAT-GOBI-ALTAI/ Altai</h3>')[1].split('</h3>')[0].split('</table>')
assert len(tables)==4
point = (46+22/60+37/3600,96+13/60+2/3600)
sun = ephem.Sun()
o = ephem.Observer()
o.pressure = 0
o.lat,o.lon = map(str,point)
seen=set()
errors=[[] for _ in range(4)]
prior=[0]*4
for group,table in enumerate(tables[:3]):
    text = ' '.join(re.sub('<[^>]*>',' ',table).split())
    months = range(4*group+1,4*group+5)
    assert '462237N 0961302E '+' '.join(calendar.month_abbr[m].upper() for m in months) in text
    rows=re.findall(r'<tr\b[^>]*>(.*?)</tr>',table,re.S)
    assert len(rows)==35
    for i,row in enumerate(rows[4:],1):
        values=[re.sub('<[^>]*>','',s).strip() for s in re.findall(r'<td\b[^>]*>(.*?)</td>',row,re.S)]
        assert len(values)==17 and int(values[0])==i
        for j,m in enumerate(months):
            times=values[1+j*4:5+j*4]
            if i>calendar.monthrange(2026,m)[1]:
                assert not any(times)
                continue
            date=dt.datetime(2026,m,i)
            assert date not in seen
            seen.add(date)
            for k,clock in enumerate(times):
                assert re.fullmatch(r'(?:[01]\d|2[0-3])[0-5]\d',clock)
                target=int(clock[:2])*60+int(clock[2:])
                if k<2 and target>=19*60:
                    prior[k]+=1
                    target-=1440
                o.horizon=-math.radians(6 if k in (0,3) else 50/60)
                calc=o.next_rising if k<2 else o.next_setting
                event=calc(sun,start=ephem.Date(date)-0.25,use_center=True)
                errors[k].append(round(1440*(event-ephem.Date(date)))-target)
assert len(seen)==365
result=dict(point=point,year=2026,prior=prior,counts=[[sum(abs(e)<=n for e in column) for n in range(4)] for column in errors],
            peak=[max(map(abs,column)) for column in errors])
Path(__file__).resolve().parents[1].joinpath('site/calendar/review/altai-utc.json').write_text(json.dumps(result)+'\n')
print(result)
