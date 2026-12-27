import { expect, test } from 'vitest';
import { toFormData } from '@/lib/formData';

test('sends null as an empty value and skips undefined', () => {
  const file = new File(['image'], 'photo.png');

  const form = toFormData({ day: 6, about: null, avatar: file, missing: undefined });

  expect([...form.keys()]).toEqual(['day', 'about', 'avatar']);
  expect(form.get('day')).toBe('6');
  expect(form.get('about')).toBe('');
  expect(form.get('avatar')).toHaveProperty('name', 'photo.png');
});
