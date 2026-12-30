import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { fail, makeUser, mockApi, ok, renderApp } from '@/test/app';

test('opens and closes the profile popup', async () => {
  mockApi({ 'GET /me': ok(makeUser()), 'GET /dialogs/chunk': ok([]) });
  const { location } = renderApp('/dialogs');
  const toggle = await screen.findByRole('button', { name: 'Anna' });

  await userEvent.click(toggle);
  await userEvent.click(screen.getByRole('main'));
  expect(screen.queryByRole('link', { name: 'Edit profile' })).toBeNull();

  await userEvent.click(toggle);
  await userEvent.click(screen.getByRole('link', { name: 'Edit profile' }));
  expect(location()).toBe('/profile/edit');
  expect(screen.queryByRole('link', { name: 'Edit profile' })).toBeNull();
});

test('navigates from the mobile menu and closes it', async () => {
  mockApi({ 'GET /me': ok(makeUser()), 'GET /dialogs/chunk': ok([]) });
  const { location } = renderApp('/profile');
  const menu = await screen.findByRole('navigation', { name: 'Mobile menu' });

  await userEvent.click(within(menu).getByRole('button', { name: 'Open menu' }));
  await userEvent.click(within(menu).getByRole('link', { name: 'Messages' }));

  expect(location()).toBe('/dialogs');
  expect(within(menu).queryByRole('link')).toBeNull();
});

test('shows a guest the header without menus', async () => {
  mockApi({ 'GET /me': fail(401) });
  renderApp('/login');

  await screen.findByRole('button', { name: 'Sign in' });

  expect(screen.getByRole('img', { name: 'Logo' })).toBeDefined();
  expect(screen.queryByRole('navigation')).toBeNull();
});

test.each([
  ['/dialogs', 'Your messages | Social'],
  ['/profile', 'Anna Sender | Social'],
  ['/profile/edit', 'Edit account | Social'],
  ['/profile/settings', 'Settings | Social'],
  ['/about', 'Social'],
  ['/unknown', 'Page not found | Social'],
  ['/profile/abc', 'Page not found | Social'],
  ['/dialogs/12x', 'Page not found | Social'],
])('sets the title of %s', async (path, title) => {
  mockApi({ 'GET /me': ok(makeUser()), 'GET /dialogs/chunk': ok([]) });

  renderApp(path);

  await waitFor(() => expect(document.title).toBe(title));
});
