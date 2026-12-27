import { expect, test } from 'vitest';
import { formatFull, formatShort } from '@/lib/datetime';

const now = new Date(2026, 11, 27, 12, 0);

test.each([
  [new Date(2026, 11, 27, 9, 5), '09:05'],
  [new Date(2026, 11, 26, 23, 59), '26 Dec'],
  [new Date(2026, 10, 27, 12, 0), '27 Nov'],
  [new Date(2025, 11, 27, 12, 0), '27 Dec 2025'],
])('formats %s as %s', (date, expected) => {
  expect(formatShort(date.toISOString(), now)).toBe(expected);
});

test('formats the full date', () => {
  expect(formatFull(new Date(2026, 0, 2, 3, 4).toISOString())).toBe('2026-01-02 03:04');
});
