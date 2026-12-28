"""Extract six daily start times from Malaysian authority calendars offline."""
from pathlib import Path
import calendar
import datetime as dt
import hashlib
import json
import re
import sys
import pymupdf

source, destination = map(Path, sys.argv[1:])
months = "JANUARI FEBRUARI MAC APRIL MEI JUN JULAI OGOS SEPTEMBER OKTOBER NOVEMBER DISEMBER".split()
week = "ISNIN SELASA RABU KHAMIS JUMAAT SABTU AHAD".split()


def extract(file):
    year = 2000 + int(file.stem[-2:])
    code = file.stem[:3]
    rows = []
    pdf = pymupdf.open(file)
    for m in range(1,13):
        page = pdf[m-1 if code=="sgr" else m]
        text = page.get_text(sort=True).upper()
        if file.stem == "lbn27" and m == 2:
            text = text.replace("05:25     0635", "05:25     06:35")
        text = re.sub(r"SELASA[ \t]+JUMADAL[ \t]+AKHIRAH\s*\n", "SELASA ", text)
        title = ' '.join(text.split())[:260]
        assert str(year) in title and months[m-1] in title, (m,title[:155])
        assert {"sgr":"ZON 1", "wly":"KUALA LUMPUR", "lbn":"LABUAN"}[code] in title
        # Some rightmost Isha labels are raised slightly above the date row.
        text = re.sub(r"(?m)^[ \t]+(\d\d:\d\d)[ \t]*\n([^\n]+(?:\s+\d\d:\d\d){6})[ \t]*$", r"\2 \1", text)
        lines = [s for s in text.splitlines() if s.count(":")>=5]
        # The 2021 Labuan PDF repeats 28 February as a nonexistent 29th.
        if file.stem == "lbn21" and m == 2:
            assert len(lines)==29 and lines[-1].split()[0]=="29" and lines[-1].split()[1:]==lines[-2].split()[1:]
            lines.pop()
        assert len(lines)==calendar.monthrange(year,m)[1], (m,len(lines))
        for d,line in enumerate(lines,1):
            date = dt.date(year,m,d)
            assert int(re.search(r'\d+',line)[0])==d, (date,line)
            if code=="sgr" or year==2027:
                assert week[date.weekday()] in line, (date,line)
            clocks = [int(h)*60+int(k) for h,k in re.findall(r'\b(\d?\d):([0-5]\d)\b',line)]
            assert len(clocks)==7 and clocks[1]-clocks[0]==10, (date,line)
            times = [t+720 if i>=3 and t<720 else t for i,t in enumerate(clocks)]
            assert all(a<b<1440 for a,b in zip(times,times[1:])), (date,times)
            rows.append(','.join([date.isoformat(),*map(str,times[1:])]))
    return '\n'.join(rows)+'\n'


sources = json.loads(Path(__file__).with_suffix('.json').read_text())
for name, record in sources.items():
    data = extract(source / (name+'.pdf'))
    digest = hashlib.sha256(data.encode()).hexdigest()
    assert digest == record['digest'], (name,digest)
    (destination/('direct-'+name+'.csv')).write_text(data)
