"""Offline Diyanet XLSX check. Run with the private archive root as argument."""
import datetime as dt
import json
from pathlib import Path
import re
import sys
from xml.etree import ElementTree as ET
from zipfile import ZipFile
from zoneinfo import ZoneInfo
import ephem

assert ephem.__version__ == '4.2.1'
archive=Path(sys.argv[1])
folder=archive/'clock-refresh-2027'
root=Path(__file__).resolve().parents[2]
points={p['id']:p for p in json.loads((root/'location-catalog/locations.json').read_text())}
districts={
 '2WCNN':(15507,'Jargalant(ulan batur)'), '5NBYB':(15491,'Tarhatay'),
 'VR6ZV':(13553,'Gali'), 'ET9YU':(11324,'Mondorah'), '4XA4X':(11350,'Welshpool(wa)'),
 'CK6SU':(11412,'Croydon (q)'), 'X4PUU':(11316,'Santa teresa'), 'E3Q5T':(11417,'Alice well'),
 'KS2K8':(13546,'Gagra'), 'WNTUP':(15480,'Beleu'), 'JBCXM':(15481,'Boro burgaasa'),
 'BXTUY':(15489,'Oygor'), '4N4AW':(15490,'Soog'), '6C43T':(15495,'Uliast'),
 'R42R9':(15487,'Khoilik'), 'AP9XQ':(15521,'Altay (govi altay)'), 'Z9DYF':(15488,'Namir')}
index=json.loads((root/'prayer-times/site/calendar/review/indexed-clocks.json').read_text())
assert {r['id']:r['num'] for r in index['sites']}=={k:v[0] for k,v in districts.items()}
if sys.argv[2:] == ['--transitions']:
    districts.update({'AX9N8':(9078,'Winnipeg'),'44QX8':(15147,'Havana')})
else:
    assert not sys.argv[2:]
refs={}
for path in ('docs-next/controls','docs-next/valid','annual103/prior184','annual103/annual',
             'annual103/quarantine/nuuk-partial','polar2027/annual'):
    for row in json.loads((archive/(path+'.json')).read_text()):
        assert refs.setdefault(row['id'],row['days'])==row['days']
assert len(refs)==750
result={}
for key,old in refs.items():
    record=result[key]=dict(old=old)
    if key not in districts:
        continue
    district,name=districts[key]
    with ZipFile(folder/(key+'.xlsx')) as book:
        sheet=ET.fromstring(book.read('xl/worksheets/sheet1.xml'))
    rows=[[''.join(c.itertext()) for c in r] for r in sheet.findall('.//{*}row')]
    assert len(rows)==368 and len(old)==365
    assert rows[1]==['Yearly Prayer Times for '+name]
    assert rows[2]==['Gregorian Calendar Date','Hijri Date','Fajr','Sun','Dhuhr','Asr','Maghrib','Isha']
    slug=name.lower().replace('(','').replace(')','').replace(' ','-')
    path='winnipeg-prayer-times' if district==9078 else 'gali-prayer-times' if district==13553 else 'gagra-prayer-times' if district==13546 else 'prayer-time-for-'+slug
    record.update(num=district,name=name,url=f'https://namazvakitleri.diyanet.gov.tr/en-US/{district}/{path}',current=[],noon=[])
    point=points[key]
    zone=ZoneInfo(point['timezone'])
    observer=ephem.Observer()
    observer.pressure=0
    observer.lat,observer.lon=str(point['latitude']),str(point['longitude'])
    for i,(date,hijri,*times) in enumerate(rows[3:]):
        d=dt.date(2027,1,1)+dt.timedelta(days=i)
        assert date==d.strftime('%d.%m.%Y') and old[i][0]==d.isoformat()
        assert len(times)==6 and all(re.fullmatch(r'(?:[01]\d|2[0-3]):[0-5]\d',t) for t in times)
        start=dt.datetime.combine(d,dt.time(),zone).astimezone(dt.timezone.utc)
        transit=observer.next_transit(ephem.Sun(),start=ephem.Date(start))
        local=transit.datetime().replace(tzinfo=dt.timezone.utc).astimezone(zone)
        assert local.date()==d
        record['noon'].append(round(local.hour*60+local.minute+local.second/60+local.microsecond/6e7)+5)
        record['current'].append([d.isoformat(),*times])
json.dump(result,sys.stdout,separators=(',',':'))
