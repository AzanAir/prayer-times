"""Private source extraction. Compare timetable starts, excluding all congregation clocks."""
import datetime as dt
import json
from pathlib import Path
import re
import sys
import zipfile
import xml.etree.ElementTree as ET

base = Path(sys.argv[1])
tables = {}
for year in range(2027,2033):
    with zipfile.ZipFile(base/f'LUPT-{year}.xlsx') as z:
        sheets = ET.fromstring(z.read('xl/workbook.xml')).findall('.//{*}sheet')
        assert sheets[1].get('name') == '24-hr format'
        labels = [''.join(t.itertext()) for t in ET.fromstring(z.read('xl/sharedStrings.xml'))]
        rows = [{c.get('r')[0]:c.findtext('{*}v') for c in r}
                for r in ET.fromstring(z.read('xl/worksheets/sheet2.xml')).findall('.//{*}row')]
    assert rows[0]['H'] == str(year)
    assert [labels[int(rows[2][k])] for k in 'DEFGIJ'] == ['Fajr','Sunrise','Zuhr','‘Asr','Maghrib','‘Ishā']
    assert labels[int(rows[3]['G'])] == '(mithl 1)'
    body = []
    for row in rows[4:4+(366 if year%4==0 else 365)]:
        if not row.get('B'):
            continue
        date = dt.date(1899,12,30)+dt.timedelta(days=int(row['B']))
        assert date == dt.date(year,1,1)+dt.timedelta(days=len(body)),(date,len(body),row)
        times = [float(row[k])*1440 for k in 'DEFGHIJ']
        assert all(abs(n-round(n)) < 0.00001 for n in times)
        body.append([date.isoformat(),*map(round,times)])
    tables['lupt'+str(year)] = body
page = (base/'eastlondon.html').read_text()
headers = re.findall(r'<th[^>]*>([^<>]+)</th>',page)
columns = [5,4,7,9,10,12,14]
i = headers.index('Gregorian date')
assert [headers[i+c] for c in columns] == ['Fajr Begins','Sunrise','Zuhr Begins','Asr Mithl 1','Asr Mithl 2','Maghrib Begins','Ishā Begins']
for row in re.findall(r'<tr\b[^>]*>(.*?)</tr>',page,re.S):
    cells = re.findall(r'<td[^>]*>([^<>]+)</td>',row)
    if not cells or not re.fullmatch(r'\d\d/\d\d/202[67]',cells[0]):
        continue
    date = dt.datetime.strptime(cells[0],'%d/%m/%Y').date()
    body = tables.setdefault('elm'+str(date.year),[])
    assert date==dt.date(date.year,1,1)+dt.timedelta(days=len(body)),(date,len(body),row)
    times=[]
    for k in columns:
        h,m=map(int,cells[k].split(':'))
        assert 1<=h<=12 and 0<=m<60
        times.append(h*60+m+(720 if k>=7 and h<11 else 0))
    body.append([date.isoformat(),*times])
for key,rows in tables.items():
    assert len(rows)==(366 if int(key[-4:])%4==0 else 365)
    for row in rows:
        assert all(a<b for a,b in zip(row[1:],row[2:])),row
json.dump(tables,sys.stdout)
