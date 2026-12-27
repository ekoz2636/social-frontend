import { type Browser, expect, type Page } from '@playwright/test';

/** Data of database/seeders/E2eSeeder.php of the backend. */
export const PASSWORD = 'e2e-password';

export const users = {
  /** 25 dialogs, the first one has 60 messages; nothing is changed */
  reader: 'reader@e2e.test',
  /** the same data, dialogs and messages are deleted */
  cleaner: 'cleaner@e2e.test',
  /** have a common dialog */
  anna: 'anna@e2e.test',
  boris: 'boris@e2e.test',
  editor: 'editor@e2e.test',
  settings: 'settings@e2e.test',
};

export const RARE_WORD = 'xylophone';

interface Profile {
  id: number;
  firstName: string;
}

/** The seeder creates users in a fixed order: 25 partners, then the others. */
const FIRST_ID = 1_000_000;
export const profileIds = {
  firstPartner: FIRST_ID,
  public: FIRST_ID + 31,
  private: FIRST_ID + 32,
  invisible: FIRST_ID + 33,
  deleted: FIRST_ID + 34,
};
/** The first dialogs of the reader and of the cleaner. */
export const dialogIds = { reader: FIRST_ID, cleaner: FIRST_ID + 25 };

/** Logs in without the form, it has its own scenario. */
export async function loginAs(page: Page, email: string): Promise<Profile> {
  const response = await page.request.post('/api/auth/login', {
    data: { email, password: PASSWORD },
    headers: { 'Sec-Fetch-Site': 'same-origin' },
  });
  expect(response.status()).toBe(200);

  return ((await response.json()) as { data: Profile }).data;
}

export async function submitLogin(page: Page, email: string, password: string): Promise<void> {
  await page.getByTitle('email').first().fill(email);
  await page.getByTitle('password', { exact: true }).first().fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

export async function logout(page: Page): Promise<void> {
  await page.locator('.header__profile-toggle').click();
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL('/login');
}

/** Opens a page of one more user, with separate cookies. */
export async function openAs(browser: Browser, email: string): Promise<Page> {
  const context = await browser.newContext();
  const page = await context.newPage();
  await loginAs(page, email);

  return page;
}

export function toast(page: Page, type: 'info' | 'errors') {
  return page.locator(`.messages__${type}`);
}
