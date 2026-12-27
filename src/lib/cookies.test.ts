import { afterEach, expect, test } from 'vitest';
import { getCookie } from '@/lib/cookies';

afterEach(() => {
  document.cookie = 'token=; max-age=0';
  document.cookie = 'my-token=; max-age=0';
});

test('returns the decoded value', () => {
  document.cookie = 'my-token=other';
  document.cookie = 'token=a%3D%3D';

  expect(getCookie('token')).toBe('a==');
});

test('returns null if there is no such cookie', () => {
  document.cookie = 'my-token=other';

  expect(getCookie('token')).toBeNull();
});
