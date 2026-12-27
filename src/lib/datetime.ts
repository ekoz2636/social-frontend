import { shortMonth } from '@/lib/birthdate';

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function time(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** The time for today, the day for this year, otherwise the full date. */
export function formatShort(value: string, now = new Date()): string {
  const date = new Date(value);
  const day = `${pad(date.getDate())} ${shortMonth(date.getMonth() + 1)}`;

  if (date.getFullYear() !== now.getFullYear()) {
    return `${day} ${date.getFullYear()}`;
  }

  return date.toDateString() === now.toDateString() ? time(date) : day;
}

export function formatFull(value: string): string {
  const date = new Date(value);

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${time(date)}`;
}
