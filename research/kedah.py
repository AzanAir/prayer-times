"""Offline Kedah review. Reserve each Hijri month's first available date for its offset."""
from pathlib import Path
import datetime as dt
import hashlib
import json
import re
import sys
import pymupdf

pdf,archive,out = map(Path,sys.argv[1:])
pins={1:'0399a284ae4e254335a74b0fe8fb2dda05ec309e73651d571f88a9f8f60b58e0',
      2:'26a9da2be5ea280852af96d9c81bf887e223d88a83b6acd162afb2b5986e447c',
      5:'aae44e80be809659fa2d7b7c2b7bba15354da52ab6320f98665d84c85e72c843'}
days="Isnin Selasa Rabu Khamis Jumaat Sabtu Ahad".split()
months="Jan Feb Mac Apr Mei Jun Jul Ogos Sep Okt Nov Dis".split()
english="Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
hmonths="Muh Saf Raw Rak Jaw Jak Rej Syb Ram Syw Zkh Zhj".split()
fields="fajr syuruk dhuhr asr maghrib isha".split()
def y24(z):
    path=pdf/f'kdh0{z}.pdf'
    assert hashlib.sha256(path.read_bytes()).hexdigest()==pins[z]
    doc=pymupdf.open(path)
    text=" ".join((" ".join(p.get_text() for p in doc)).split())
    assert f'Zon: KDH0{z} ' in text
    data=re.findall(r"(\d\d-\w+-2024) (\S+) (\S+) ((?:\d{1,2}:\d\d [ap]m ){7})",text)
    assert len(data)==366
    for i,(date,hijri,weekday,row) in enumerate(data):
        day=dt.date(2024,1,1)+dt.timedelta(days=i)
        assert date==f'{day.day:02d}-{english[day.month-1]}-2024' and days[day.weekday()]==weekday
        d,m,y=hijri.split('-')
        hh=f'{y}-{hmonths.index(m)+1:02d}-{d}'
        ts=[int(h)%12*60+int(m)+(720 if a=='pm' else 0) for h,m,a in re.findall(r'(\d+):(\d+) ([ap]m)',row)]
        assert len(ts)==7 and ts[1]-ts[0]==10 and ts==sorted(ts)
        yield day,hh,ts[1:]
def y26(z):
    src=json.loads((archive/f'KDH0{z}-direct.json').read_text())
    assert src['zone']==f'KDH0{z}' and len(src['prayerTime'])==365
    for i,row in enumerate(src['prayerTime']):
        day=dt.date(2026,1,1)+dt.timedelta(days=i)
        assert row['date']==f'{day.day:02d}-{months[day.month-1]}-2026'
        yield day,row['hijri'],[int(row[k][:2])*60+int(row[k][3:5]) for k in fields]
for year,load in [(2026,y26),(2024,y24)]:
    sample=list(zip(*map(load,pins)))
    assert len(sample)==(366 if year==2024 else 365)
    with (out/f'kedah{year}.csv').open('w') as f:
        for a,b,c in sample:
            assert a[:2]==b[:2]==c[:2]
            print(a[0],a[1],*a[2],*b[2],*c[2],file=f,sep=',')
