import { expect, test } from '@playwright/test';
import {
  dialogIds,
  loginAs,
  logout,
  PASSWORD,
  profileIds,
  submitLogin,
  toast,
  users,
} from './fixtures';

test('1. registration, logout and login', async ({ page }) => {
  const email = `new-${Date.now()}@e2e.test`;
  const form = page.locator('form', { has: page.getByRole('button', { name: 'Sign up' }) });
  await page.goto('/register');
  await form.getByTitle('first name').fill('Nina');
  await form.getByTitle('last name').fill('New');
  await form.getByTitle('Day of birth').selectOption('29');
  await form.getByTitle('Month of birth').selectOption('February');
  await form.getByTitle('Year of birth').selectOption('2000');
  await form.getByTitle('email').fill(email);
  await form.getByTitle('password', { exact: true }).fill('secret');
  await form.getByTitle('password confirmation').fill('secret');
  await form.getByRole('button', { name: 'Sign up' }).click();

  await expect(page).toHaveURL('/profile');
  await expect(page.getByRole('heading', { name: 'Nina New' })).toBeVisible();
  await expect(page.getByText('29 Feb 2000')).toBeVisible();

  await logout(page);
  await submitLogin(page, email, 'wrong');
  await expect(toast(page, 'errors')).toHaveText('Incorrect login or password.');

  await submitLogin(page, email, 'secret');
  await expect(page.getByRole('heading', { name: 'Nina New' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Nina New' })).toBeVisible();
});

test('2. addresses and redirects', async ({ page }) => {
  await page.goto('/dialogs');
  await expect(page).toHaveURL('/login?next=%2Fdialogs');
  await submitLogin(page, users.reader, PASSWORD);
  await expect(page).toHaveURL('/dialogs');

  const redirects = {
    '/': '/profile',
    '/login': '/profile',
    '/profile/view': '/profile',
    [`/profile/view?id=${profileIds.public}`]: `/profile/${profileIds.public}`,
    '/dialog?id=12': '/dialogs/12',
  };
  for (const [from, to] of Object.entries(redirects)) {
    await page.goto(from);
    await expect(page).toHaveURL(to);
  }

  await page.goto('/unknown');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page).toHaveTitle('Page not found | Social');
});

test('8. protection of the API', async ({ page, request }) => {
  expect((await request.get('/api/me')).status()).toBe(401);

  await loginAs(page, users.reader);
  const forged = await page.request.post('/api/messages/send', {
    data: { dialogId: 1, text: 'forged' },
    headers: { 'Sec-Fetch-Site': 'cross-site' },
  });
  expect(forged.status()).toBe(419);

  // the first dialog of another user
  await page.goto(`/dialogs/${dialogIds.cleaner}`);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});
