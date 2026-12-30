import { expect, type Page, test } from '@playwright/test';
import { dialogIds, loginAs, openAs, RARE_WORD, users } from './fixtures';

const items = (page: Page) => page.locator('.dialog-item');
const messages = (page: Page) => page.locator('.message__text');

test('5. list of dialogs', async ({ page }) => {
  await loginAs(page, users.cleaner);
  await page.goto('/dialogs');
  await expect(items(page)).toHaveCount(20);
  const dialog = items(page).filter({ hasText: 'Partner Number02' });

  await dialog.hover();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'No' }).click();
  await expect(dialog.getByRole('button', { name: 'restore' })).toBeHidden();

  await dialog.hover();
  await dialog.getByRole('button', { name: 'Delete' }).click();
  await page.getByRole('button', { name: 'Yes' }).click();
  await expect(dialog.getByRole('button', { name: 'restore' })).toBeVisible();

  // the server does not count the deleted dialog any more, nothing must be skipped
  await items(page).last().scrollIntoViewIfNeeded();
  await expect(items(page)).toHaveCount(25);

  await dialog.getByRole('button', { name: 'restore' }).click();
  await expect(dialog.getByRole('button', { name: 'restore' })).toBeHidden();
  await page.reload();
  await expect(dialog).toBeVisible();

  await dialog.getByText('Last message of Number02').click();
  await expect(page).toHaveURL(/\/dialogs\/\d+$/);
  await expect(page).toHaveTitle('Messages from Partner Number02 | Social');
});

test('6a. older messages are loaded without a jump', async ({ page }) => {
  await loginAs(page, users.reader);
  await page.goto(`/dialogs/${dialogIds.reader}`);
  await expect(messages(page)).toHaveCount(20);
  await expect(messages(page).last()).toHaveText('Message 60');
  await expect(messages(page).last()).toBeInViewport();

  const visible = page.getByText('Message 46', { exact: true });
  const top = () => visible.evaluate((element) => element.getBoundingClientRect().top);
  await page.evaluate(() => window.scrollTo(0, 190));
  const before = await top();
  await expect(messages(page)).toHaveCount(40);
  expect(Math.abs((await top()) - before)).toBeLessThan(2);

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(messages(page)).toHaveCount(60);
  await expect(messages(page).first()).toHaveText('Message 1');
});

test('6b. search and deletion of messages', async ({ page }) => {
  await loginAs(page, users.cleaner);
  await page.goto(`/dialogs/${dialogIds.cleaner}`);
  await expect(messages(page)).toHaveCount(20);

  await page.getByRole('button', { name: 'Search in dialog' }).click();
  await page.getByPlaceholder('Search...').fill(RARE_WORD);
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(messages(page)).toHaveText([`Message 3 with a rare word: ${RARE_WORD}`]);
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(messages(page)).toHaveCount(20);

  await messages(page).filter({ hasText: 'Message 60' }).click();
  await messages(page).filter({ hasText: 'Message 58' }).click();
  await expect(page.getByText('2 messages')).toBeVisible();
  await page.getByRole('button', { name: 'delete' }).click();
  await expect(messages(page).last()).toHaveText('Message 59');
  await expect(messages(page).filter({ hasText: 'Message 58' })).toHaveCount(0);

  await page.reload();
  await expect(messages(page).last()).toHaveText('Message 59');
  await expect(messages(page).nth(-2)).toHaveText('Message 57');
});

test('7. messages are delivered without a reload', async ({ page: anna, browser }) => {
  await loginAs(anna, users.anna);
  const boris = await openAs(browser, users.boris);
  for (const page of [anna, boris]) {
    const subscribed = page
      .waitForEvent('websocket')
      .then((socket) =>
        socket.waitForEvent('framereceived', ({ payload }) =>
          String(payload).includes('subscription_succeeded'),
        ),
      );
    await page.goto('/dialogs');
    await items(page).first().getByText('Hello, Boris').click();
    await subscribed;
  }

  const send = 'Write message...';
  await anna.getByPlaceholder(send).fill('How are <b>you</b>?');
  await anna.getByPlaceholder(send).press('Enter');
  await expect(anna.getByPlaceholder(send)).toHaveValue('');
  await expect(messages(boris).last()).toHaveText('How are <b>you</b>?');

  await boris.getByPlaceholder(send).fill('Fine');
  await boris.getByRole('button', { name: 'Send' }).click();
  await expect(messages(anna)).toHaveText(['Hello, Boris', 'How are <b>you</b>?', 'Fine']);
  await expect(messages(boris)).toHaveText(['Hello, Boris', 'How are <b>you</b>?', 'Fine']);
  await boris.context().close();
});
