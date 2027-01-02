"""Parse the ELM 2023 mirror locally. No publication of timetable rows."""
import calendar, datetime, hashlib, json, pathlib, re
import pdfplumber
root = pathlib.Path("test-data/private/swarm/london143")
source = root / "elm.pdf"
assert hashlib.sha256(source.read_bytes()).hexdigest() == "cf46961f62581dda8b99cee58a66f2d5c596dc85bcd71ac66cd4ffed71a0cb6b"
rows = []
with pdfplumber.open(source) as pdf:
    assert len(pdf.pages) == 12
    for m, page in enumerate(pdf.pages, 1):
        lines = page.extract_text().splitlines()
        assert calendar.month_name[m].upper()+" 2023" in lines[0]
        assert "1 Mithl 2 Mithl" in lines[2] and lines[2].count("Begins") == 4
        for line in lines:
            match = re.match(r"^(\d+)\s+(.*)", line)
            if not match or line.count(":") < 8:
                continue
            n, clocks = match.groups()
            date = datetime.date(2023,m,int(n))
            assert date == datetime.date(2023,1,1)+datetime.timedelta(days=len(rows))
            clocks = re.sub(r"([0-9]) *: *([0-5]) *([0-9])",r"\1:\2\3",clocks)
            values = re.findall(r"(\d{1,2}):([0-5]\d)",clocks)
            assert len(values)==12, line
            times=[]
            for j in (0,2,3,5,6,8,10):
                h,minute=map(int,values[j])
                assert 1 <= h <= 12
                times.append((h+12*(j>=3 and h<11))*60+minute)
            assert all(a<b for a,b in zip(times,times[1:])),line
            rows.append([str(date),*times])
assert len(rows)==365
# Cross-check the selected columns against the document's internal text order.
from pypdf import PdfReader
check=[]
for m,page in enumerate(PdfReader(source).pages,1):
    for line in page.extract_text().splitlines():
        cells=re.findall(r'(\d{1,2})\s*:\s*([0-5])\s*(\d)',line)
        if len(cells)<8: continue
        assert len(cells)==12,line
        date=datetime.date(2023,m,int(line.split()[0]))
        values=[int(h)%12*60+int(a+b)+(720 if j>=3 and int(h)!=11 else 0) for j,(h,a,b) in enumerate(cells) if j in [0,2,3,5,6,8,10]]
        check.append([str(date),*values])
assert check==rows,(len(check),[(a,b) for a,b in zip(check,rows) if a!=b][:2])
(root/"elm.json").write_text(json.dumps(rows, separators=(",",":"))+"\n")
