"""Independent 2027 sunrise, transit, one-shadow and sunset for Asia/Oceania."""
import datetime as dt
import json
from pathlib import Path
import math
import re
import sys
from zoneinfo import ZoneInfo
import ephem

assert ephem.__version__ == '4.2.1'
root, catalog = map(Path, sys.argv[1:])
points = {p["id"]: p for p in json.loads(catalog.read_text())}
path = Path(__file__).resolve().parent
countries = {code: region for region, codes in re.findall(
    r'  (AS|OC):"([A-Z ]+)"', (path / 'continent-groups.mjs').read_text()) for code in codes.split()}
records = {}
for src in ("docs-next/controls", "docs-next/valid", "annual103/prior184", "annual103/annual",
            "annual103/quarantine/nuuk-partial", "polar2027/annual"):
    for row in json.loads((root / (src+".json")).read_text()):
        assert records.setdefault(row["id"], row["days"]) == row["days"]
assert len(records) == 750
sun = ephem.Sun()
output = []
for place, rows in records.items():
    p = points[place]
    region = countries.get(p["countryCode"])
    if not region:
        continue
    observer = ephem.Observer()
    observer.lat, observer.lon = str(p["latitude"]), str(p["longitude"])
    observer.pressure = 0
    zone = ZoneInfo(p["timezone"])
    counts = [dict(near=0, disjoint=0, residual=0) for _ in range(4)]
    shifted = []
    evenings = []
    evening_count = [0,0,0]
    assert len(rows) == 365
    for i, (date, _, *printed) in enumerate(rows):
        assert date == (dt.date(2027, 1, 1)+dt.timedelta(days=i)).isoformat()
        start = dt.datetime.fromisoformat(date).replace(tzinfo=zone).astimezone(dt.timezone.utc)
        transit = observer.next_transit(sun, start=ephem.Date(start))
        observer.date = transit
        sun.compute(observer)
        shadow = math.degrees(math.atan(1/(1+1/math.tan(sun.alt))))
        observer.horizon = str(-50/60)
        rise = observer.previous_rising(sun, start=transit, use_center=True)
        sunset = observer.next_setting(sun, start=transit, use_center=True)
        observer.horizon = str(shadow)
        asr = observer.next_setting(sun, start=transit, use_center=True)
        assert rise < transit < asr < sunset
        differences = []
        for clock, crossing, margin in zip(printed[:4], (rise,transit,asr,sunset), (-7,5,4,7)):
            local = crossing.datetime().replace(tzinfo=dt.timezone.utc).astimezone(zone)
            assert local.date().isoformat() == date
            h,m = map(int,clock.split(':'))
            differences.append(60*h+m-(60*local.hour+local.minute+local.second/60+local.microsecond/6e7+margin))
        shift = next((s for s in (-60,60) if all(abs(d-s)<=3 for d in differences)),0)
        if shift:
            if not shifted or shifted[-1][2]!=shift or shifted[-1][1]!=i-1:
                shifted.append([i,i,shift])
            shifted[-1][1]=i
        # Isolate declination sampling while holding the time of solar transit fixed.
        def approximate(instant):
            sun.compute(instant)
            lat = float(observer.lat)
            cosine = ((math.sin(math.radians(-50/60))-math.sin(lat)*math.sin(sun.dec)) /
                      (math.cos(lat)*math.cos(sun.dec)))
            return (float(transit)-float(sunset))*1440+4*math.degrees(math.acos(cosine))
        zero = ephem.Date(date.replace('-', '/'))
        deltas = [differences[3], differences[3]-approximate(zero), differences[3]-approximate(transit)]
        for j,delta in enumerate(deltas):
            evening_count[j] += int(abs(delta)<=1.5)
        if not shift and abs(differences[3])>2:
            evenings.append([date,*[round(d,4) for d in deltas]])
        for c,d in zip(counts,differences):
            c["near"] += int(abs(d)<=1.5)
            # No integer minute within 60 seconds of both model and printed clock.
            c["disjoint"] += int(abs(d)>2)
            c["residual"] += int(abs(d-shift)>2)
    output.append(dict(id=place,region=region,country=p["countryCode"],days=len(rows),intervals=shifted,counts=counts,evenings=evenings,eveningCount=evening_count))
for region,n in [('AS',244),('OC',28)]:
    group = [r for r in output if r["region"]==region]
    assert len(group)==n
    print(region, sum(bool(r['intervals']) for r in group), sum(b-a+1 for r in group for a,b,s in r['intervals']))
    for k in ('near','disjoint','residual'):
        print(k,[sum(r['counts'][i][k] for r in group) for i in range(4)])
(path.parent/'site/calendar/review/daylight.json').write_text(json.dumps(output,separators=(',',':'))+'\n')
