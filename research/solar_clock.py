"""Local solar events with the margins used by the independent Diyanet controls."""
import datetime as dt
import math
import ephem

sun = ephem.Sun()


def crossings(observer, zone, date, isha):
    start = dt.datetime.fromisoformat(date).replace(tzinfo=zone).astimezone(dt.timezone.utc)
    transit = observer.next_transit(sun, start=ephem.Date(start))
    observer.date = transit
    sun.compute(observer)
    shadow = math.degrees(math.atan(1 / (1 + 1 / math.tan(sun.alt))))
    def cross(altitude, evening=False):
        observer.horizon = str(altitude)
        fn = observer.next_setting if evening else observer.previous_rising
        value = fn(sun, start=transit, use_center=True)
        assert abs(value - transit) < .51
        return value
    def wall(event, margin):
        local = event.datetime().replace(tzinfo=dt.timezone.utc).astimezone(zone)
        assert local.date().isoformat() == date
        return round(local.hour * 60 + local.minute + local.second / 60 + local.microsecond / 6e7) + margin
    return [wall(cross(-18), 0), wall(cross(-50/60), -7), wall(transit, 5),
            wall(cross(shadow, True), 4), wall(cross(-50/60, True), 7), wall(cross(-isha, True), 0)]


def minute(s):
    hour, m = map(int, s.split(":"))
    return hour * 60 + m
