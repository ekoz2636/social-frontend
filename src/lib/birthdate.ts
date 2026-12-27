import type { User } from '@/api/types';

export type Birthdate = Pick<User, 'dayOfBirth' | 'monthOfBirth' | 'yearOfBirth'>;

export const EMPTY_BIRTHDATE: Birthdate = {
  dayOfBirth: null,
  monthOfBirth: null,
  yearOfBirth: null,
};

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const FIRST_YEAR = 1900;
const LEAP_YEAR = 2000;

export function shortMonth(month: number): string {
  return (MONTHS[month - 1] ?? '').slice(0, 3);
}

export function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

/** The longest month and a leap year are taken for the parts that are not selected yet. */
export function daysInMonth(month: number | null, year: number | null): number {
  return new Date(year ?? LEAP_YEAR, month ?? 1, 0).getDate();
}

export function birthYears(): number[] {
  return range(FIRST_YEAR, new Date().getFullYear());
}

/** Drops the day that does not exist in the selected month. */
export function normalizeBirthdate(date: Birthdate): Birthdate {
  const { dayOfBirth, monthOfBirth, yearOfBirth } = date;
  const isValid = (dayOfBirth ?? 0) <= daysInMonth(monthOfBirth, yearOfBirth);

  return isValid ? date : { ...date, dayOfBirth: null };
}

/** Returns null if the date is not complete. */
export function formatBirthdate({
  dayOfBirth,
  monthOfBirth,
  yearOfBirth,
}: Birthdate): string | null {
  if (dayOfBirth === null || monthOfBirth === null || yearOfBirth === null) {
    return null;
  }

  return `${String(dayOfBirth).padStart(2, '0')} ${shortMonth(monthOfBirth)} ${yearOfBirth}`;
}
