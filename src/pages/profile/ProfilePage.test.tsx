import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { fail, makeUser, mockApi, ok, renderApp } from '@/test/app';

const deletedAt = '2026-12-01T00:00:00.000000Z';
const other = makeUser({ id: 5, firstName: 'Paul', lastName: 'Public', about: 'About Paul' });

test.each(['/profile', '/profile/7'])('shows the own profile at %s', async (path) => {
  mockApi({ 'GET /me': ok(makeUser()) });
  renderApp(path);

  await screen.findByRole('heading', { name: 'Anna Sender' });

  expect(screen.getByText('06 May 1990')).toBeDefined();
  expect(screen.getByRole('link', { name: 'Edit profile' })).toBeDefined();
  expect(screen.queryByText('About')).toBeNull();
});

test('shows the profile of another user', async () => {
  mockApi({ 'GET /me': ok(makeUser()), 'GET /profiles/5': ok(other) });
  renderApp('/profile/5');

  await screen.findByRole('heading', { name: 'Paul Public' });

  expect(screen.getByText('About Paul')).toBeDefined();
  expect(screen.queryByRole('link', { name: 'Edit profile' })).toBeNull();
  expect(document.title).toBe('Paul Public | Social');
});

test('does not show hidden fields', async () => {
  const hidden = { dayOfBirth: null, monthOfBirth: null, yearOfBirth: null, about: null };
  mockApi({ 'GET /me': ok(makeUser()), 'GET /profiles/5': ok({ ...other, ...hidden }) });
  renderApp('/profile/5');

  await screen.findByRole('heading', { name: 'Paul Public' });

  expect(screen.queryByText('Date of birth')).toBeNull();
  expect(screen.queryByText('About')).toBeNull();
});

test('shows a deleted profile without the button to restore it', async () => {
  mockApi({ 'GET /me': ok(makeUser()), 'GET /profiles/5': ok({ ...other, deletedAt }) });
  renderApp('/profile/5');

  await screen.findByText('The page was deleted.');

  expect(screen.queryByRole('button', { name: 'Restore account' })).toBeNull();
  expect(screen.queryByText('Paul Public')).toBeNull();
  expect(document.title).toBe('(Deleted account) | Social');
});

test('restores the own profile', async () => {
  mockApi({
    'GET /me': ok(makeUser({ deletedAt })),
    'POST /profile/restore': ok(makeUser()),
  });
  renderApp('/profile');

  await userEvent.click(await screen.findByRole('button', { name: 'Restore account' }));

  await screen.findByRole('heading', { name: 'Anna Sender' });
  expect(screen.getByRole('status').textContent).toBe('The profile has been restored.');
});

test('shows that the profile does not exist', async () => {
  mockApi({ 'GET /me': ok(makeUser()), 'GET /profiles/5': fail(404) });
  renderApp('/profile/5');

  await screen.findByRole('heading', { name: 'Page not found' });
});
