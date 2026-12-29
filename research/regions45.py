"""Private extraction of QCH 1448 wall calendars from the original PDFs."""
from pathlib import Path
from datetime import date,timedelta
from hashlib import sha256
import re,pymupdf,json
p=Path("test-data/private/swarm/regions45")
pins=["48e6a915a0c14c41e218f722c1f1da92cc1517a42bad8b2b0af9e20f3a60a6df","9912aaf395669d45104b82141e4889471b1014e9ab863974d35e5501deb0b781","5b9e1bc705cee055c586ff3f8a202da5060823411c49e9b9403e1847c7b787be"]
data=[]
for i,digest in enumerate(pins,3):
    pdf=p/f"q{i}.pdf"
    assert sha256(pdf.read_bytes()).hexdigest()==digest
    with pymupdf.open(pdf) as f:
        assert len(f)==(60 if i==3 else 62)
        for day in range(1,len(f)//2):
            page=f[day*2]
            words=page.get_text("words")
            when=date(2026,8,14)+timedelta(days=len(data))
            assert when.strftime("%B") in page.get_text()
            assert when.strftime("%A") in page.get_text(), (when,page.get_text()[:100])
            assert any(x<100 and y<90 and v==str(when.day) for x,y,_,_,v,*_ in words),when
            clocks=sorted((int(y>190),-x,v) for x,y,_,_,v,*_ in words if 170<y<215 and x<180 and re.fullmatch(r'\d+:\d\d',v))
            assert len(clocks)==6,(when,clocks)
            values=[]
            for j,(_,_,v) in enumerate(clocks):
                h,m=map(int,v.split(':'))
                values.append(60*h+m+720*(j>=3))
            assert values==sorted(values) and values[-1]-values[-2]==90,(when,values)
            data.append([when.isoformat(),values])
assert len(data)==89
(p/"doha.json").write_text(json.dumps(data)+"\n")
# Reuse the original independent airless −50′ sunset calculation.
import subprocess,sys
table=subprocess.run([sys.executable,"research/doha-sunset.py"], input="".join(d+",\n" for d,_ in data), text=True, capture_output=True,check=True)
(p/"sun.csv").write_text(table.stdout)
