"""Validate the public annual tables independently of the clock-shift control."""
import datetime as dt
import hashlib
import json
from pathlib import Path
import re
import sys
from xml.etree import ElementTree as ET
from zipfile import ZipFile

folder=Path(sys.argv[1])
archive=json.loads(Path(sys.argv[2]).read_text())
sites={
    '7JHLD': ('Aihui ( heihe )',12422,'aihui-heihe-prayer-times'),
    '2BJ64': ('Bugt',12434,'prayer-time-for-bugt'),
    '9QUML': ('Klyuchi',14887,'prayer-time-for-klyuchi'),
    '5QKY5': ('Hoshoot (olgiy)',15485,'prayer-time-for-hoshoot-olgiy'),
    'Z9DYF': ('Namir',15488,'prayer-time-for-namir')
}
out={}
for key,(name,num,slug) in sites.items():
    with ZipFile(folder/(key+'.xlsx')) as book:
        sheet=ET.fromstring(book.read('xl/worksheets/sheet1.xml'))
    rows=[[''.join(c.itertext()) for c in r] for r in sheet.findall('.//{*}row')]
    assert len(rows)==368
    assert rows[1]==['Yearly Prayer Times for '+name]
    assert rows[2]==['Gregorian Calendar Date','Hijri Date','Fajr','Sun','Dhuhr','Asr','Maghrib','Isha']
    days=[]
    for i,(date,hijri,*times) in enumerate(rows[3:]):
        d=dt.date(2027,1,1)+dt.timedelta(days=i)
        assert date==d.strftime('%d.%m.%Y')
        assert len(times)==6 and all(re.fullmatch(r'(?:[01]\d|2[0-3]):[0-5]\d',t) for t in times)
        days.append([d.isoformat(),*times])
    assert days==archive[key]['old']
    if key=='Z9DYF':
        assert days==archive[key]['current']
    out[key]=dict(name=name,days=len(days),identical=6*len(days),
                  url=f'https://namazvakitleri.diyanet.gov.tr/en-US/{num}/{slug}',
                  sha256=hashlib.sha256(json.dumps(days,separators=(',',':')).encode()).hexdigest())
json.dump(out,sys.stdout,indent=2)
