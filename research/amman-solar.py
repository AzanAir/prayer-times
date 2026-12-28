"""Independent flat horizon and solar depression controls. No timetable fitting."""
import datetime as dt
import ephem
import sys
import csv
from zoneinfo import ZoneInfo

assert ephem.__version__ == '4.2.1'
zone = ZoneInfo('Asia/Amman')

def event(date, east, depression):
    observer = ephem.Observer()
    observer.lat, observer.lon = ('31.98333','35.98333') if east else ('32.025','35.8381')
    observer.pressure = 0
    observer.horizon = str(-depression)
    observer.date = date
    crossing = observer.next_rising if east else observer.next_setting
    instant = crossing(ephem.Sun(), use_center=True).datetime().replace(tzinfo=dt.timezone.utc)
    local = instant.astimezone(zone)
    assert local.date().isoformat() == date
    return round(local.hour*60 + local.minute + local.second/60 + local.microsecond/6e7)

dates = set()
for filename in sys.argv[1:]:
    with open(filename) as f:
        dates.update(row[0] for row in csv.reader(f))
assert len(dates) == 96
for date in sorted(dates):
    print(date, event(date, True, 50/60), event(date, True, 2.0),
          event(date, False, 50/60), event(date, False, 2.0), sep=',')
