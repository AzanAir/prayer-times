"""Parse the ELM 2024 mirror locally. No publication of timetable rows."""
import calendar, datetime, hashlib, json, pathlib, re
import pdfplumber
root = pathlib.Path("test-data/private/swarm/london82")
source = root / "elm.pdf"
assert hashlib.sha256(source.read_bytes()).hexdigest() == "9e1d88cfa5ca98a6b8efeeeb996170684edef124eb4c837e81c35d1ca933c0f8"
rows = []
with pdfplumber.open(source) as pdf:
    assert len(pdf.pages) == 12
    for m, page in enumerate(pdf.pages, 1):
        lines = page.extract_text().splitlines()
        assert calendar.month_name[m].upper()+" 2024" in lines[0]
        assert "1 Mithl 2 Mithl" in lines[2] and lines[2].count("Begins") == 4
        for line in lines:
            match = re.match(r"^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s*(\d+)\s+(.*)", line)
            if not match:
                continue
            wd, n, clocks = match.groups()
            date = datetime.date(2024,m,int(n))
            assert date == datetime.date(2024,1,1)+datetime.timedelta(days=len(rows))
            assert wd == calendar.day_abbr[date.weekday()]
            values = re.findall(r"(\d{1,2}):([0-5]\d)",clocks)
            assert len(values)==12, line
            times=[]
            for j in (0,2,3,5,6,8,10):
                h,minute=map(int,values[j])
                assert 1 <= h <= 12
                times.append((h+12*(j>=3 and h<11))*60+minute)
            assert all(a<b for a,b in zip(times,times[1:])),line
            rows.append([str(date),*times])
assert len(rows)==366
(root/"elm.json").write_text(json.dumps(rows, separators=(",",":"))+"\n")
