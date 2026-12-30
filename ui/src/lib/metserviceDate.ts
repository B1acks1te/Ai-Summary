import { DateTime } from 'luxon';

const MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
const WEEKDAYS = 'mon tue wed thu fri sat sun'.split(' ');

/**
 * MetService dates carry no year ("Friday 1 Jan", "1 Jan"). Assuming the
 * current year breaks every forecast that crosses New Year, so take the
 * year (last, this or next) that lands closest to now and, when a weekday
 * is given, matches it. Returns null if the text holds no usable date.
 */
export function parseMetServiceDate(
  text: string,
  now: DateTime = DateTime.now(),
): DateTime<true> | null {
  const match = text.match(
    /(?:\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s+)?\b(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i,
  );
  if (!match) return null;

  const [, weekdayName, day, monthName] = match;
  const month = MONTHS.indexOf(monthName.toLowerCase()) + 1;
  const weekday = weekdayName
    ? WEEKDAYS.indexOf(weekdayName.toLowerCase()) + 1
    : null;

  const distance = (d: DateTime) => Math.abs(d.toMillis() - now.toMillis());
  const candidates = [now.year - 1, now.year, now.year + 1]
    .map((year) => DateTime.fromObject({ year, month, day: Number(day) }))
    .filter((d): d is DateTime<true> => d.isValid)
    .filter((d) => weekday === null || d.weekday === weekday)
    .sort((a, b) => distance(a) - distance(b));

  return candidates[0] ?? null;
}
