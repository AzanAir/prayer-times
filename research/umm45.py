"""Read the King Fahd Complex 1448 city sheets by glyph position. Local files only."""
from pathlib import Path
import math
import datetime as dt
from hashlib import sha256
import sys
import json
import pymupdf
import ephem

assert ephem.__version__ == '4.2.1'
cities = {
    'makkah': ('umm45','b6846d3d48c42fa400fe47b68ce75e149be6b573d74ebe11a17c470ce904cefa','21.399587','39.820917'),
    'madinah': ('umm55','09312ec362ee96c8186ef3321ca8615ae51a15c9dc94efc9f1bcd989909ec2ce','24.473668','39.629912'),
    'riyadh': ('umm55','0bedddf93b546ab4194ce1e4931fe2d06d9a9ced41b318d341849abfb7d12415','24.664126','46.814232'),
    'dammam': ('umm55','27ba571cdec1c541a330d6e99882f8854eea67e11c84047dbeccb3167ff4ddcd','26.43442','50.10326'),
}
city = sys.argv[1] if len(sys.argv)>1 else 'makkah'
folder, expected, latitude, longitude = cities[city]
pdf = Path('test-data/private/swarm') / folder / (city+'.pdf')
digest = sha256(pdf.read_bytes()).hexdigest()
assert digest == expected
doc = pymupdf.open(pdf)
assert len(doc) == 12
rows = []
first = dt.date(2026, 6, 16)
for month, page in enumerate(doc, 1):
    glyphs = [(c['origin'][0], c['origin'][1], c['c'])
              for block in page.get_text('rawdict', flags=0)['blocks']
              for line in block.get('lines', []) for span in line['spans'] for c in span['chars']
              if c['c'].isdigit() and 240 < c['origin'][1] < 900]
    heights = sorted(set(round(y, 1) for x, y, c in glyphs if 98 < x < 147))
    assert len(heights) in (29, 30)
    for day, y0 in enumerate(heights, 1):
        date = first + dt.timedelta(days=len(rows))
        def cell(left,right):
            return ''.join(c for x,y,c in sorted(glyphs) if left <= x < right and abs(y-y0) < 2)
        assert int(cell(483,531)) == day and int(cell(424,483)) == date.day, (date,day)
        clocks = []
        for i,left in enumerate([371,316,262,208,153,98]):
            value = cell(left,left+52)
            assert len(value) in (3,4), (date,left,value)
            h,m = int(value[:-2]),int(value[-2:])
            assert 0 < h <= 12 and 0 <= m < 60
            # Dammam and Riyadh can have a pre-noon Dhuhr. The page has no AM/PM column.
            if i == 2:
                assert h in (11, 12, 1)
                hour = 13 if h == 1 else h
            elif i < 2:
                assert 2 <= h <= 8
                hour = h
            else:
                assert 1 <= h <= 10
                hour = h + 12
            clocks.append(hour*60+m)
        assert all(a < b for a,b in zip(clocks,clocks[1:])),(date,clocks)
        rows.append(dict(date=date.isoformat(),month=month,clocks=clocks))
assert len(rows) == 355
observer = ephem.Observer()
observer.lat, observer.lon, observer.pressure = latitude, longitude, 0
sun = ephem.Sun()
for row in rows:
    midnight = dt.datetime.fromisoformat(row['date'])-dt.timedelta(hours=3)
    noon = observer.next_transit(sun, start=ephem.Date(midnight))
    observer.date = noon
    sun.compute(observer)
    shadow = math.degrees(math.atan(1/(1+1/math.tan(sun.alt))))
    def cross(alt,setting=False):
        observer.horizon=str(alt)
        fn=observer.next_setting if setting else observer.previous_rising
        return fn(sun,start=noon,use_center=True)
    row['solar']=[(t.datetime()-midnight).total_seconds()/60 for t in
                  (cross(-18.5),cross(-50/60),noon,cross(shadow,True),cross(-50/60,True))]
print(json.dumps(dict(digest=digest,rows=rows)))
