"""Normalize the DUM Moscow Region annual calendar for private comparison."""
import calendar
import datetime
import hashlib
from pathlib import Path
import re
import sys
import pymupdf

path = Path(sys.argv[1])
assert hashlib.sha256(path.read_bytes()).hexdigest() == '0b4da91c7af0d42df8a06202f5f08b7d5d8faefb705a89f51acfc89b3dbb1c54'
months = 'Январь Февраль Март Апрель Май Июнь Июль Август Сентября Октябрь Ноябрь Декабрь'.split()
with pymupdf.open(path) as pdf:
    assert len(pdf)==12
    for m,page in enumerate(pdf,1):
        text=' '.join(page.get_text().split())
        assert months[m-1] in text and 'День Фаджр Шурук Зухр Аср Магриб Иша' in text, text[:140]
        rows=re.findall(r'\b(\d{1,2}) ((?:\d\d:\d\d ){5}\d\d:\d\d)',text)
        assert len(rows)==calendar.monthrange(2025,m)[1]
        for j,(day,values) in enumerate(rows,1):
            assert j==int(day)
            print(datetime.date(2025,m,j),*values.split(),sep=',')
