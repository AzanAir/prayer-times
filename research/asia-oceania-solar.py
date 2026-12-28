"""Test twilight against offsets selected from four other clocks, never twilight.
Requires the original six private calendar archives and IANA 2026f.
"""
import datetime as dt
import json
import math
import re
from pathlib import Path
import sys
import zoneinfo
import ephem

assert ephem.__version__ == '4.2.1'
assert (Path(zoneinfo.TZPATH[0]) / '+VERSION').read_text().strip() == '2026f'
archive, catalog = map(Path, sys.argv[1:])
root = Path(__file__).resolve().parents[1]
daylight = {r["id"]:r for r in json.loads((root/"site/calendar/review/daylight.json").read_text())}
assert len(daylight) == 272
# The model's angle choices are inputs. Do not import any predicted times.
angles = {code:int(angle) for code,angle in re.findall(
    r'^  ([A-Z]{2}): \[(16|17),', (root/'src/country.ts').read_text(), re.M)}
points = {p["id"]: p for p in json.loads(catalog.read_text())}
entries = {}
for path in ("docs-next/controls", "docs-next/valid", "annual103/prior184", "annual103/annual",
             "annual103/quarantine/nuuk-partial", "polar2027/annual"):
    for row in json.loads((archive / (path + ".json")).read_text()):
        assert entries.setdefault(row["id"], row["days"]) == row["days"]
assert len(entries) == 750
sun = ephem.Sun()


def crosses(observer, zone, date, isha, boundaries):
    base = dt.datetime.combine(date, dt.time(12), zone).astimezone(dt.timezone.utc)
    transit = observer.next_transit(sun, start=ephem.Date(base - dt.timedelta(hours=10)))
    midnight = ephem.Date(transit.datetime().replace(hour=0,minute=0,second=0,microsecond=0))
    def dec(instant):
        sun.compute(instant)
        return float(sun.dec)
    # Match the UTC date of mean solar noon, including dates just east of the date line.
    # Select the meridian passage nearest civil noon.
    noon = dt.datetime.combine(date,dt.time(12))-dt.timedelta(hours=math.degrees(observer.lon)/15)
    mean_noon = min((noon+dt.timedelta(days=i) for i in (-1,0,1)),
                    key=lambda t: abs(t-base.replace(tzinfo=None)))
    assert abs(mean_noon-transit.datetime())<dt.timedelta(minutes=20)
    zero = ephem.Date(mean_noon.replace(hour=0,minute=0,second=0,microsecond=0))
    if zero != midnight:
        boundaries.append([date.isoformat(),transit.datetime().isoformat(timespec="seconds"),mean_noon.isoformat(timespec="seconds")])
    declinations = [dec(midnight), dec(transit), dec(zero)]
    def local_minute(event):
        local = event.datetime().replace(tzinfo=dt.timezone.utc).astimezone(zone)
        if local.date() == date:
            return local.hour*60 + local.minute + local.second/60 + local.microsecond/6e7
    def fixed(d):
        phi = float(observer.lat)
        cos_h = ((math.sin(math.radians(-angle))-math.sin(phi)*math.sin(d)) /
                 (math.cos(phi)*math.cos(d)))
        if abs(cos_h)>1:
            return None
        return local_minute(ephem.Date(transit+sign*math.acos(cos_h)/(2*math.pi)))
    for angle, sign, fn in [(18,-1,observer.previous_rising),(isha,1,observer.next_setting)]:
        observer.horizon = str(-angle)
        try:
            event = fn(sun, start=transit, use_center=True)
        except (ephem.AlwaysUpError, ephem.NeverUpError):
            event = None
        physical = local_minute(event) if event and abs(event-transit)<=.51 else None
        yield [physical, *map(fixed,declinations)]


def pair():
    return [dict(days=0,raw=0,matched=0,conflict=0,residual=0,offset=0,lost=0,missing=0) for _ in range(2)]


def score(stat, instant, printed, shift):
    if instant is None:
        stat['missing'] += 1
        return
    h,m = map(int,printed.split(':'))
    assert 0 <= h < 24 and 0 <= m < 60
    raw = 60*h + m - instant
    after = raw - shift
    stat['days'] += 1
    stat['offset'] += int(shift != 0)
    stat['raw'] += int(abs(raw)<=1.5)
    stat['matched'] += int(abs(after)<=1.5)
    stat['lost'] += int(abs(raw)<=1.5 and abs(after)>1.5)
    stat['conflict'] += int(abs(raw)>2)
    stat['residual'] += int(abs(after)>2)


output = []
for place, clocks in sorted(daylight.items()):
    p = points[place]
    country = p["countryCode"]
    assert country == clocks["country"]
    zone = zoneinfo.ZoneInfo(p["timezone"])
    o = ephem.Observer()
    o.lat, o.lon = str(p["latitude"]), str(p["longitude"])
    o.pressure = 0
    rows = entries[place]
    assert len(rows)==365
    r = dict(id=place,region=clocks["region"],angle=angles[country],boundaries=[],ordinary=pair(),seasonal=pair(),midnight=pair(),transit=pair(),mean=pair())
    for i,(date,*printed) in enumerate(rows):
        day = dt.date(2027,1,1)+dt.timedelta(days=i)
        assert date==day.isoformat() and len(printed)==6
        shifts = [s for a,b,s in clocks["intervals"] if a<=i<=b]
        assert len(shifts)<=1
        shift = shifts[0] if shifts else 0
        # Quarantine possible northern transition dates, even if both angles exist.
        sample = r["seasonal" if p["latitude"]>=44 and 3<=day.month<=10 else "ordinary"]
        for k,(values,label) in enumerate(zip(crosses(o,zone,day,angles[country],r["boundaries"]),[printed[0],printed[5]],strict=True)):
            score(sample[k],values[0],label,shift)
            if sample is r['ordinary']:
                for mode,instant in zip(('midnight','transit','mean'),values[1:],strict=True):
                    score(r[mode][k],instant,label,shift)
    output.append(r)
for area in ("AS","OC"):
    for mode in ("ordinary","midnight","transit","mean","seasonal"):
        for i in [0,1]:
            totals = {k:sum(r[mode][i][k] for r in output if r["region"]==area) for k in pair()[0]}
            print(area,mode,i,totals)
(root/"site/calendar/review/asia-oceania-solar.json").write_text(json.dumps(output,separators=(',',':'))+'\n')
