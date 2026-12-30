"""Private transcription. These five columns do not include sunrise."""
from pathlib import Path
import datetime as dt
import hashlib, json, re, unicodedata
import pymupdf

pdf=Path('test-data/private/swarm/umm55/moh1444.pdf')
digest=hashlib.sha256(pdf.read_bytes()).hexdigest()
assert digest=='5da42addcc8cd9fead6321013090a802633ee6f0ea02b38fac4f9d6add3c3b1b'
doc=pymupdf.open(pdf)
assert len(doc)==21 and not doc.is_repaired
data=[]
for i,title,id in [(1,'الرياض','PALSX'),(2,'مكةالمكرمة','9TBAN'),(3,'المدينةالمنورة','XARNW'),(4,'جدة','GL2FT'),(12,'حائل','ZDW9L'),(14,'تبوك','E88RX')]:
    words=doc[i].get_text('words')
    label=''.join(w[4] for w in words if w[0]<134 and 100<w[1]<166)
    assert unicodedata.normalize("NFKC",label).replace('ـ','')==title
    days=sorted((w[1],int(w[4])) for w in words if 239<w[0]<281 and w[4].isdigit())
    assert [day for _,day in days]==list(range(1,30))
    rows=[]
    for y,day in days:
        clocks=[]
        for j,x in enumerate([218,181,143,105,66]):
            values=[w[4] for w in words if abs(w[0]-x)<6 and abs(w[1]-y)<4 and re.fullmatch(r'\d+:\d\d',w[4])]
            assert len(values)==1,(i,day,x,values)
            h,m=map(int,values[0].split(':'))
            assert 0<=m<60 and 1<=h<=12
            clocks.append(60*(h+12*int(j>=2 or (j==1 and h==1)))+m)
        assert all(a<b for a,b in zip(clocks,clocks[1:])),(i,day,clocks)
        rows.append([(dt.date(2023,3,23)+dt.timedelta(days=day-1)).isoformat(),*clocks])
    data.append(dict(id=id,page=i+1,rows=rows))
print(json.dumps(dict(digest=digest,data=data)))
