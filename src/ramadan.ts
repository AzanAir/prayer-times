/** The first evening belongs to Ramadan, the evening preceding Eid does not. */
export interface RamadanWindow {
  firstEvening: string;
  eidEve: string;
}

export function isRamadanNight(date: string, window: RamadanWindow): boolean {
  const start = calendarDay(window.firstEvening);
  const end = calendarDay(window.eidEve);
  const nights = (end - start) / 86400000;
  if (nights !== 29 && nights !== 30) throw new RangeError("Invalid Ramadan window");
  const night = calendarDay(date);
  return start <= night && night < end;
}

export function calendarDay(date: string): number {
  if (typeof date !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) {
    throw new RangeError("Expected YYYY-MM-DD");
  }
  const instant = new Date(date + "T00:00:00Z");
  if (!Number.isFinite(instant.getTime()) || instant.toISOString().slice(0, 10) !== date) {
    throw new RangeError("Invalid calendar date");
  }
  return instant.getTime();
}
