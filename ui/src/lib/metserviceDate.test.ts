import { DateTime } from 'luxon';
import { describe, expect, it } from 'vitest';
import { parseMetServiceDate } from './metserviceDate';

const iso = (text: string, now: string) =>
  parseMetServiceDate(text, DateTime.fromISO(now))?.toISODate();

describe('parseMetServiceDate', () => {
  it('rolls forward into next year', () => {
    expect(iso('Friday 1 Jan', '2026-12-31')).toBe('2027-01-01');
    expect(iso('Monday 4 Jan', '2026-12-31')).toBe('2027-01-04');
    expect(iso('1 Jan', '2026-12-31')).toBe('2027-01-01');
  });
  it('looks back into last year', () => {
    expect(iso('Thursday 31 Dec', '2027-01-01')).toBe('2026-12-31');
  });
  it('handles a mid-year date and rubbish', () => {
    expect(iso('Tuesday 24 March', '2026-03-23')).toBe('2026-03-24');
    expect(iso('no date here', '2026-03-23')).toBeUndefined();
  });
});
