"""Offline cross-check. Input is private JSONL from moonsighting-polar.mjs."""
from collections import Counter
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
import json
import math
import sys

import ephem

assert ephem.__version__ == '4.2.1'
observer = ephem.Observer()
observer.pressure = 0
sun = ephem.Sun()


def geometry(row):
    observer.lat = str(row['lat'])
    observer.lon = str(row['lon'])
    start = ephem.Date(row['date'].replace('-', '/'))
    transit = observer.next_transit(sun, start=start-row['lon']/360)
    observer.date = transit
    sun.compute(observer)
    altitude = math.degrees(sun.alt)
    shadow = math.degrees(math.atan(1/(1+1/math.tan(sun.alt)))) if altitude > 0 else 0

    def crossing(degrees, evening):
        observer.horizon = str(degrees)
        find = observer.next_setting if evening else observer.previous_rising
        try:
            t = find(sun, start=transit, use_center=True)
        except (ephem.AlwaysUpError, ephem.NeverUpError):
            return None
        return round(1440*(t-start)) if abs(t-transit) < 0.51 else None

    return [crossing(-18, False), crossing(-50/60, False),
            round(1440*(transit-start)), crossing(shadow, True) if shadow > 16/60 else None,
            crossing(-50/60, True), crossing(-18, True)]


stats = {k: Counter() for k in ['fajr','sunrise','dhuhr','asr','maghrib','isha']}
seen = set()
impossible = set()
published = 0
with open(sys.argv[1]) as source:
    for line in source:
        r = json.loads(line)
        key = (r['id'],r['date'])
        assert key not in seen
        seen.add(key)
        published += sum(x is not None for x in r['diffs'])
        if r['noonAsrGap'] <= -2:
            impossible.add((*key, 'noon-asr'))
        midnight = datetime.fromisoformat(r['date']).replace(tzinfo=timezone.utc)
        zone = ZoneInfo(r['tz'])
        for i,(name,minute) in enumerate(zip(stats,geometry(r))):
            counts = stats[name]
            delta = r['diffs'][i]
            if delta is None or abs(delta) <= 1:
                continue
            counts['misses'] += 1
            if r['est'][i]:
                counts['estimated'] += 1
                if i in (0,5):
                    adjacent = r['diffs'][1 if i==0 else 4]
                    if adjacent is not None and abs(delta-adjacent)<=1:
                        counts['interval_agrees'] += 1
                if minute is None:
                    counts['no_local_crossing'] += 1
                continue
            if minute is None:
                counts['unconfirmed'] += 1
                continue
            # Provider and engine differences are wall-clock minutes.
            # Geometry is UTC. Compare against the actual dated instant.
            error = r['utc'][i] - (minute + [0,0,5,0,3,0][i])
            counts['local'] += 1
            counts['within_1'] += int(abs(error)<=1)
            counts['max_abs'] = max(counts['max_abs'],abs(error))
            counts['provider_outside_1'] += int(abs(delta-error)>1)
            counts['disjoint'] += int(abs(delta-error)>2)
            counts['exact_geometry'] += int(error==0)
            if abs(delta-error)>2 and i not in (2,3):
                # For every allowable instant under the independent ±1 minute
                # test, confirm that local time cannot match the provider.
                def clock(utc_minute):
                    t = (midnight+timedelta(minutes=utc_minute)).astimezone(zone)
                    return t.hour*60+t.minute
                ref = clock(r['utc'][i])-delta
                for shift in (-1,0,1):
                    local = clock(r['utc'][i]-error+shift)
                    assert abs((local-ref+720)%1440-720)>1
                impossible.add((*key,name))
assert len(seen)==7665
assert sum(s['misses'] for s in stats.values())==2935
assert published==40193
print(json.dumps(dict(events=stats, published=published,
    order=sum(k[-1]=='noon-asr' for k in impossible),
    geometry=sum(k[-1]!='noon-asr' for k in impossible),
    upper=published-len(impossible)),indent=2))
