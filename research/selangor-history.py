"""Read the eight historical Selangor zone 2 and 3 PDFs offline."""
import calendar, datetime, hashlib, pathlib, re, sys
import pymupdf

source, folder = map(pathlib.Path,sys.argv[1:])
week = "ISNIN SELASA RABU KHAMIS JUMAAT SABTU AHAD".split()
for z in [2,3]:
    for y in range(2023,2027):
        name = f"zone{z}-{y%100}"
        doc = pymupdf.open(source/(name+".pdf"))
        assert len(doc)==12
        data = []
        for m,page in enumerate(doc,1):
            raw = page.get_text()
            title = " ".join(raw.upper().split())
            assert "JANUARI FEBRUARI MAC APRIL MEI JUN JULAI OGOS SEPTEMBER OKTOBER NOVEMBER DISEMBER".split()[m-1] in title
            if name=="zone3-26":
                assert "BAGI PUNCAK BUKIT JUGRA, TAMBAH 1 MINIT UNTUK WAKTU MAGHRIB DAN TOLAK 1 MINIT UNTUK WAKTU SYURUQ" in title
            assert f"ZON {z}" in raw and str(y) in raw and ("SABAK BERNAM" if z==2 else "KLANG") in raw
            blocks = re.split(r"\b("+"|".join(week)+r")\b",raw)
            assert len(blocks)==1+2*calendar.monthrange(y,m)[1],(name,m,len(blocks))
            for d,(wd,row) in enumerate(zip(blocks[1::2],blocks[2::2]),1):
                date = datetime.date(y,m,d)
                assert wd==week[date.weekday()] and int(row.split()[0])==d,(date,wd)
                times = [int(h)*60+int(k) for h,k in re.findall(r"\b(\d?\d):([0-5]\d)\b",row)]
                assert len(times)==7 and all(t<1440 for t in times),(date,times)
                if z==2 and date==datetime.date(2023,12,3):
                    # The column before Subuh reads 05:46. Retain the printed Subuh.
                    assert times[:2]==[346,355]
                else:
                    assert times[1]-times[0]==10,(date,times)
                values = [t+720 if j>=2 and t<720 else t for j,t in enumerate(times[1:])]
                assert all(a<b for a,b in zip(values,values[1:]))
                data.append(",".join([str(date),*map(str,values)]))
        contents="\n".join(data)+"\n"
        print(name,hashlib.sha256(contents.encode()).hexdigest())
        (folder/(name+".csv")).write_text(contents)
