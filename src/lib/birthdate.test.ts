import { expect, test } from 'vitest';
import { daysInMonth, formatBirthdate, normalizeBirthdate } from '@/lib/birthdate';

test.each([
  [null, null, 31],
  [2, null, 29],
  [2, 2023, 28],
  [2, 2024, 29],
  [2, 1900, 28],
  [6, 2023, 30],
  [12, 2023, 31],
])('month %s of %s has %i days', (month, year, days) => {
  expect(daysInMonth(month, year)).toBe(days);
});

test('drops a day that does not exist', () => {
  const date = { dayOfBirth: 31, monthOfBirth: 2, yearOfBirth: null };

  expect(normalizeBirthdate(date)).toEqual({ ...date, dayOfBirth: null });
  expect(normalizeBirthdate({ ...date, monthOfBirth: 3 }).dayOfBirth).toBe(31);
});

test('formats only a complete date', () => {
  const date = { dayOfBirth: 6, monthOfBirth: 9, yearOfBirth: 1990 };

  expect(formatBirthdate(date)).toBe('06 Sep 1990');
  expect(formatBirthdate({ ...date, yearOfBirth: null })).toBeNull();
});
