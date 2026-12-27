import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { keys } from '@/api/keys';
import { reloadTo } from '@/lib/navigation';
import { nextPath } from '@/session/next';
import { fail, makeUser, mockApi, ok, renderApp } from '@/test/app';

vi.mock('@/lib/navigation');

const deletedUser = makeUser({ deletedAt: '2026-12-01T00:00:00.000000Z' });

test.each([
  ['/dialogs/12?a=1', '/login?next=%2Fdialogs%2F12%3Fa%3D1'],
  ['/profile', '/login'],
  ['/', '/login'],
])('sends a guest from %s to %s', async (path, expected) => {
  mockApi({ 'GET /me': fail(401) });

  const { location } = renderApp(path);

  await screen.findByRole('button', { name: 'Sign in' });
  expect(location()).toBe(expected);
});

test.each([
  ['/login', '/profile'],
  ['/register', '/profile'],
  ['/', '/profile'],
  ['/login?next=%2Fdialogs', '/dialogs'],
])('sends an authorized user from %s to %s', async (path, expected) => {
  mockApi({ 'GET /me': ok(makeUser()) });

  const { location } = renderApp(path);

  await waitFor(() => expect(location()).toBe(expected));
});

test('keeps a deleted user on the profile page', async () => {
  mockApi({ 'GET /me': ok(deletedUser) });

  const { location } = renderApp('/dialogs');

  await screen.findByRole('button', { name: 'Restore account' });
  expect(location()).toBe('/profile');
});

test.each([
  ['/dialogs?a=1', '/dialogs?a=1'],
  ['https://evil.test', '/profile'],
  ['//evil.test', '/profile'],
  ['/\\evil.test', '/profile'],
])('returns from login with next=%s to %s', (next, expected) => {
  expect(nextPath(`?${new URLSearchParams({ next })}`)).toBe(expected);
});

test('opens the login page when the session has ended', async () => {
  mockApi({ 'GET /me': ok(makeUser()) });
  const { location, queryClient } = renderApp('/dialogs');
  await screen.findByRole('heading', { name: 'Your messages' });
  mockApi({ 'GET /dialogs/chunk': fail(401) });

  const { api } = await import('@/api/client');
  await queryClient
    .fetchQuery({ queryKey: keys.dialogs, queryFn: () => api.GET('/dialogs/chunk') })
    .catch(() => null);

  await waitFor(() => expect(location()).toBe('/login?next=%2Fdialogs'));
});

test('offers to try again if the server is not available', async () => {
  mockApi({ 'GET /me': fail(400, { message: 'Broken' }) });
  renderApp('/dialogs');
  await screen.findByText('Broken');
  mockApi({ 'GET /me': ok(makeUser()) });

  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

  await screen.findByRole('heading', { name: 'Your messages' });
});

test('logs out from the header', async () => {
  const fetchMock = mockApi({
    'GET /me': ok(makeUser()),
    'POST /auth/logout': () => new Response(null, { status: 204 }),
  });
  renderApp('/dialogs');

  await userEvent.click(await screen.findByRole('button', { name: 'Anna' }));
  await userEvent.click(screen.getByRole('button', { name: 'Log out' }));

  await waitFor(() => expect(reloadTo).toHaveBeenCalledExactlyOnceWith('/login'));
  expect(fetchMock.mock.calls.filter(([request]) => request.method === 'POST')).toHaveLength(1);
});
