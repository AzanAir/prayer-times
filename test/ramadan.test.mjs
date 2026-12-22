import test from "node:test";
import assert from "node:assert/strict";
import { calculatePrayerTimes, isRamadanNight, methods } from "@azanair/prayer-times";

for (const [firstEvening, eidEve, before, last] of [
  ["2026-02-17", "2026-03-19", "2026-02-16", "2026-03-18"],
  ["2027-02-07", "2027-03-08", "2027-02-06", "2027-03-07"],
]) {
  test("Ramadan evenings starting " + firstEvening, () => {
    for (const [date, expected] of [[before,false],[firstEvening,true],[last,true],[eidEve,false]]) {
      const ramadanNight = isRamadanNight(date, {firstEvening, eidEve});
      assert.equal(ramadanNight, expected);
      const input = { date, latitude: 21.4225, longitude: 39.8262, timezone: "Asia/Riyadh" };
      for (const method of methods) {
        const base = calculatePrayerTimes({ ...input, method });
        const day = calculatePrayerTimes({ ...input, method, ramadanNight });
        if (method === "umm-al-qura" && expected) {
          const minute = t => +t.slice(0,2)*60 + +t.slice(3);
          assert.equal(minute(day.isha)-minute(day.maghrib),120);
          assert.equal(minute(day.isha)-minute(base.isha),30);
          assert.deepEqual(day,{...base,isha:day.isha});
        } else assert.deepEqual(day,base);
      }
    }
  });
}
test("rejects impossible Ramadan windows", () => {
  assert.throws(() => isRamadanNight("2027-02-07", { firstEvening: "2027-02-07", eidEve: "2027-03-07" }));
});
