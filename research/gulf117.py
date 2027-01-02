"""Offline solar reference for Gulf. Local minutes from Fajr to Isha."""
import datetime as dt
import json
import math
from pathlib import Path
from zoneinfo import ZoneInfo

import ephem

ROOT = Path(__file__).resolve().parents[1] / "test-data/private/swarm/gulf117"


def year_rows(point):
    zone = ZoneInfo(point["timezone"])
    year = point["year"]
    start = dt.date(year, 1, 1)
    observer = ephem.Observer()
    observer.lat = str(point["latitude"])
    observer.lon = str(point["longitude"])
    # The -50 arcminute centre altitude already includes standard refraction.
    observer.pressure = 0
    sun = ephem.Sun()
    rows = []
    for i in range((dt.date(year + 1, 1, 1) - start).days):
        day = start + dt.timedelta(days=i)
        midnight = dt.datetime.combine(day, dt.time(), zone)
        zero = ephem.Date(midnight.astimezone(dt.timezone.utc))

        def minute(event):
            local = event.datetime().replace(tzinfo=dt.timezone.utc).astimezone(zone)
            assert local.date() == day
            return (local.hour * 60 + local.minute + int(local.second >= 30))

        def crossing(altitude, rising):
            observer.horizon = str(altitude)
            find = observer.next_rising if rising else observer.next_setting
            return minute(find(sun, start=zero, use_center=True))

        transit = observer.next_transit(sun, start=zero)
        sun.compute(transit)
        noon_shadow = math.tan(abs(observer.lat - sun.dec))
        asr_altitude = math.degrees(math.atan(1 / (1 + noon_shadow)))
        sunset = crossing(-50 / 60, False)
        row = [crossing(-19.5, True), crossing(-50 / 60, True), minute(transit),
               crossing(asr_altitude, False), sunset, sunset + 90]
        assert 0 <= row[0] and row[-1] < 1440 and all(a < b for a, b in zip(row, row[1:]))
        rows.append(row)
    return rows


if __name__ == "__main__":
    assert ephem.__version__ == "4.2.1"
    plan = json.loads((ROOT / "plan.json").read_text())
    assert plan and len({point["id"] for point in plan}) == len(plan)
    data = {point["id"]: year_rows(point) for point in plan}
    (ROOT / "solar.json").write_text(json.dumps(data, separators=(",", ":")) + "\n")
    print(len(data), "locations,", sum(map(len, data.values())), "local days")
