from pathlib import Path
import pdfplumber, hashlib, re, calendar, json
root = Path('test-data/private/swarm/moscow136')
source = root / '2021.pdf'
assert hashlib.sha256(source.read_bytes()).hexdigest() == '3c170949e6f32288e89fc8098b1552ed17b4c61b55b5f67e5435b35cfafad56e'
rows = {}
with pdfplumber.open(source) as pdf:
    assert len(pdf.pages)==13
    assert 'ДЛЯ ГОРОДА МОСКВЫ' in pdf.pages[0].extract_text()
    for m, page in enumerate(pdf.pages[1:], 1):
        title, header, *days = page.extract_text().splitlines()
        assert title == 'ЯНВАРЬ ФЕВРАЛЬ МАРТ АПРЕЛЬ МАЙ ИЮНЬ ИЮЛЬ АВГУСТ СЕНТЯБРЬ ОКТЯБРЬ НОЯБРЬ ДЕКАБРЬ'.split()[m-1]
        assert header.split() == 'Дата Фаджр Шурук Зухр Аср Магриб Иша'.split()
        assert len(days) == calendar.monthrange(2021,m)[1]
        for i,line in enumerate(days,1):
            d,*cells=line.split()
            assert int(d)==i and len(cells)==6
            assert all(re.fullmatch(r'(?:[01]?\d|2[0-3]):[0-5]\d',t) for t in cells),line
            assert all(a.zfill(5)<b.zfill(5) for a,b in zip(cells,cells[1:])),line
            rows[f'2021-{m:02}-{i:02}']=[int(t.split(":")[0])*60+int(t[-2:]) for t in cells]
(root/'days.json').write_text(json.dumps(rows))
