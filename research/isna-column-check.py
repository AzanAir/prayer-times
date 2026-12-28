"""Verify 2026 start columns by header location before accepting private transcriptions."""
import calendar
import csv
import hashlib
import json
from pathlib import Path
import re
import sys
import pymupdf

root = Path(__file__).resolve().parents[1]
private = Path(sys.argv[1])
king = private/'swarm/king3'
newark = private/'swarm/isna17'
king_csv, = (private/'0.5.0/isna').glob('*.csv')
events = ['fajr','sunrise','dhuhr','asr','maghrib','isha']
def sha(b):
    return hashlib.sha256(b).hexdigest()

def verify(name, rows, expected, sources, accepted, excluded):
    assert len(rows)==len(expected)==365
    for actual, archived in zip(rows,expected):
        assert actual==archived,(name,actual[0],archived[0])
    payload=json.dumps(rows,separators=(',',':')).encode()
    return dict(days=len(rows),columns=accepted,excluded=excluded,verified=len(accepted)*len(rows),
                sha256=sha(payload),sources=sources)

def page_data(path):
    with pymupdf.open(path) as doc:
        assert len(doc)==1 and not doc.is_repaired
        page=doc[0]
        words=[((x+x2)/2,y,w) for x,y,x2,_,w,*_ in page.get_text('words')]
        return words,page.get_text()

def matches(seq,pattern):
    return [(x,y,w) for x,y,w in seq if re.fullmatch(pattern,w)]

def clock(t,pm):
    h,m=map(int,t.split(':'))
    assert 1<=h<=(23 if pm else 12) and 0<=m<60
    return 60*(h%12+12*pm)+m

report={}
rows=[]
sources=[]
for m in range(1,13):
    path=king/f'king{m}.pdf'
    words,text=page_data(path)
    assert 'ISNA' in text and '15 degrees' in text
    head=[w for w in words if 130<w[1]<180]
    labels=sorted(matches(head,'Fajr|Sunrise|Dhuhr|Asr|Maghrib|Isha'))
    assert [w.lower() for x,y,w in labels]==['fajr','fajr','sunrise','dhuhr','dhuhr','asr','asr','maghrib','maghrib','isha','isha']
    excluded=[x for x,y,w in matches(head,'ICK')]
    assert len(excluded)==5
    starts=[(x,w.lower()) for x,y,w in labels if all(abs(x-c)>12 for c in excluded)]
    assert [k for x,k in starts]==events
    day_x,=[x for x,y,w in head if x<110 and w.rstrip(".") in (calendar.month_name[m],calendar.month_abbr[m],calendar.month_name[m][:4])]
    n=calendar.monthrange(2026,m)[1]
    dates=sorted((y,int(w)) for x,y,w in matches(words,r'\d{1,2}') if abs(x-day_x)<12 and 175<y<665)
    assert [d for y,d in dates]==list(range(1,n+1)),m
    for y,d in dates:
        values=[]
        for x,key in starts:
            token,=[w for cx,cy,w in matches(words,r'\d{1,2}:\d{2}') if abs(x-cx)<12 and abs(y-cy)<4]
            values.append(clock(token,key not in ('fajr','sunrise') and not (key=='dhuhr' and token.startswith('11:'))))
        assert all(a<b for a,b in zip(values,values[1:]))
        rows.append([f'2026-{m:02}-{d:02}',*values])
    name=f'ISK-Prayer-Timings-{calendar.month_name[m]}-2026.pdf'
    assert name in (king/'king-current.html').read_text()
    sources.append(dict(file=name,sha256=sha(path.read_bytes())))
with king_csv.open() as f:
    data=list(csv.DictReader(f))
expected=[[r['date'],*[int(r[k][:2])*60+int(r[k][3:]) for k in events]] for r in data]
report['kingston']=verify('kingston',rows,expected,sources,events,['ICK'])

rows=[]
expected=[]
sources=[]
papers=json.loads((newark/'inputs.json').read_text())
for i,paper in enumerate(papers,1):
    path=newark/f'newark{i:02}.pdf'
    words,text=page_data(path)
    assert sha(path.read_bytes())==paper['sha256']
    sources.append(dict(file=paper['link'],sha256=paper['sha256']))
    expected.extend([[date,*v[:2]] for date,v in paper['rows']])
    for j in range(2):
        m=i*2-1+j
        head=[w for w in words if 160<w[1]<192 and (w[0]>400)==bool(j)]
        def column(label):
            x,=[x for x,y,w in head if w==label]
            return x
        day_x=column(calendar.month_abbr[m] if m in (9,11,12) else calendar.month_name[m])
        dawn=column('Begins')
        rise=column('Sunrise')
        assert any(abs(x-dawn)<3 and w=='Fajr' for x,y,w in head)
        assert len(matches(head,'Iqama'))==2 and len(matches(head,'Adhan'))==4
        dates=sorted((y,int(w)) for x,y,w in matches(words,r'\d{1,2}') if abs(x-day_x)<10 and 192<y<525)
        assert [d for y,d in dates]==list(range(1,calendar.monthrange(2026,m)[1]+1)),m
        for y,d in dates:
            times=[]
            for x in (dawn,rise):
                t,am=[w for cx,cy,w in sorted(words) if abs(x-cx)<14 and abs(y-cy)<3]
                assert am=='AM'
                times.append(clock(t,False))
            assert times[0]<times[1]
            rows.append([f'2026-{m:02}-{d:02}',*times])
report['newark']=verify('newark',rows,expected,sources,events[:2],['Iqama','Adhan'])
(root/'site/calendar/review/isna-columns.json').write_text(json.dumps(report,indent=2)+'\n')
