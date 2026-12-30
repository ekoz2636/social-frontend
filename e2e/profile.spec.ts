import { expect, test } from '@playwright/test';
import { loginAs, logout, PASSWORD, profileIds, submitLogin, toast, users } from './fixtures';

/** The smallest JPEG picture, 1×1. */
const JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
);
const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

test('3a. profiles of other users', async ({ page }) => {
  await loginAs(page, users.reader);

  await page.goto(`/profile/${profileIds.public}`);
  await expect(page.getByRole('heading', { name: 'Paul Public' })).toBeVisible();
  await expect(page.getByText('06 May 1990')).toBeVisible();
  await expect(page.getByText('About Paul')).toBeVisible();
  await expect(page).toHaveTitle('Paul Public | Social');

  for (const [id, name] of [
    [profileIds.private, 'Peter Private'],
    [profileIds.invisible, 'Ivan Invisible'],
  ] as const) {
    await page.goto(`/profile/${id}`);
    await expect(page.getByRole('heading', { name })).toBeVisible();
    await expect(page.getByText('Date of birth')).toBeHidden();
    await expect(page.getByText('About')).toBeHidden();
  }

  await page.goto(`/profile/${profileIds.deleted}`);
  await expect(page.getByText('The page was deleted.')).toBeVisible();
  await expect(page.getByText('Dora')).toBeHidden();

  await page.goto('/profile/5');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('3b. editing of the profile', async ({ page }) => {
  await loginAs(page, users.editor);
  await page.goto('/profile');
  await page.getByRole('link', { name: 'Edit profile' }).click();

  await page
    .getByLabel('Avatar')
    .setInputFiles({ name: 'a.svg', mimeType: 'image/svg+xml', buffer: SVG });
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(toast(page, 'errors')).toContainText('The avatar must be an image.');

  await page
    .getByLabel('Avatar')
    .setInputFiles({ name: 'a.jpg', mimeType: 'image/jpeg', buffer: JPEG });
  await page.getByLabel('First name').fill('Evelyn');
  await page.getByLabel('About').fill('<b>Not bold</b>');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(toast(page, 'info')).toHaveText('Profile has been saved');

  await page.goto('/profile');
  await expect(page.getByRole('heading', { name: 'Evelyn Editor' })).toBeVisible();
  await expect(page.getByText('<b>Not bold</b>')).toBeVisible();
  const avatar = page.getByRole('img', { name: 'Evelyn Editor' });
  await expect(avatar).toHaveAttribute('src', /\/storage\/images\/avatars\/.+\.jpe?g$/);
  await expect.poll(() => avatar.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(1);
});

test('4. settings, change of the password, deletion of the profile', async ({ page }) => {
  await loginAs(page, users.settings);
  await page.goto('/profile/settings');

  await page.getByLabel('Visibility mode').selectOption('Private');
  await page.getByPlaceholder('Current password').fill(PASSWORD);
  await page.getByPlaceholder('New password', { exact: true }).fill('changed-password');
  await page.getByPlaceholder('Confirm new password').fill('changed-password');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(toast(page, 'info')).toHaveText('Settings have been saved');

  await logout(page);
  await submitLogin(page, users.settings, 'changed-password');
  await expect(page).toHaveURL('/profile');
  await page.goto('/profile/settings');
  await expect(page.getByLabel('Visibility mode')).toHaveValue('1');

  await page.getByRole('button', { name: 'Delete profile' }).click();
  await page.getByRole('button', { name: 'Yes' }).click();
  await expect(page).toHaveURL('/profile');
  await page.goto('/dialogs');
  await expect(page).toHaveURL('/profile');

  await page.getByRole('button', { name: 'Restore account' }).click();
  await expect(toast(page, 'info')).toHaveText('The profile has been restored.');
  await expect(page.getByRole('heading', { name: 'Sam Settings' })).toBeVisible();
});
