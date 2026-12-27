import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import type { Dialog } from '@/api/types';
import { limitText } from '@/components/dialog/DialogItem';
import { range } from '@/lib/birthdate';
import { fail, makeUser, mockApi, ok, renderApp } from '@/test/app';

function makeDialog(id: number): Dialog {
  const date = '2020-03-04T12:00:00.000000Z';

  return {
    id,
    partner: {
      id: id + 1000,
      firstName: 'Partner',
      lastName: `N${id}`,
      avatar: '/a.png',
      visibilityMode: 2,
    },
    message: { id, type: true, text: `Text ${id}`, readAt: null, createdAt: date, updatedAt: date },
    deletedAt: null,
    updatedAt: date,
  };
}

/** The page is long, so the next chunk is loaded only by scrolling. */
function stubScrollHeight(height: number) {
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    value: height,
    configurable: true,
  });
}

function offsets(fetchMock: ReturnType<typeof mockApi>): (string | null)[] {
  return fetchMock.mock.calls
    .map(([request]) => new URL(request.url))
    .filter((url) => url.pathname === '/api/dialogs/chunk')
    .map((url) => url.searchParams.get('offset'));
}

test('shows the dialogs', async () => {
  mockApi({ 'GET /me': ok(makeUser()), 'GET /dialogs/chunk': ok([makeDialog(1)]) });
  renderApp('/dialogs');

  const item = (await screen.findByText('Text 1')).closest('li') as HTMLElement;
  const links = within(item).getAllByRole('link');

  expect(links.map((link) => link.getAttribute('href'))).toEqual(['/profile/1001', '/dialogs/1']);
  expect(screen.getByText('04 Mar 2020')).toBeDefined();
  expect(screen.getByRole('img', { name: 'You:' })).toBeDefined();
});

test('shows that there are no dialogs', async () => {
  mockApi({ 'GET /me': ok(makeUser()), 'GET /dialogs/chunk': ok([]) });
  renderApp('/dialogs');

  await screen.findByText('You have no dialogs yet.');
});

test('shows the error of loading', async () => {
  mockApi({ 'GET /me': ok(makeUser()), 'GET /dialogs/chunk': fail(400, { message: 'Broken' }) });
  renderApp('/dialogs');

  await screen.findByText('Broken');
});

test('deletes and restores a dialog', async () => {
  const fetchMock = mockApi({
    'GET /me': ok(makeUser()),
    'GET /dialogs/chunk': ok([makeDialog(1), makeDialog(2)]),
    'POST /dialogs/delete': ok([]),
    'POST /dialogs/restore': ok([]),
  });
  renderApp('/dialogs');
  await screen.findByText('Text 2');
  const deleteButton = () => screen.getAllByTitle('Delete')[1] as HTMLElement;
  const posts = () => fetchMock.mock.calls.filter(([{ method }]) => method === 'POST');

  await userEvent.click(deleteButton());
  await userEvent.click(screen.getByRole('button', { name: 'No' }));
  expect(posts()).toHaveLength(0);

  await userEvent.click(deleteButton());
  await userEvent.click(screen.getByRole('button', { name: 'Yes' }));
  await userEvent.click(await screen.findByRole('button', { name: 'restore' }));

  await waitFor(() => expect(screen.getAllByTitle('Delete')).toHaveLength(2));
  expect(await posts()[0]?.[0].json()).toEqual({ id: 2 });
  expect(await posts()[1]?.[0].json()).toEqual({ id: 2 });
});

test('loads more by scrolling and does not count deleted dialogs', async () => {
  stubScrollHeight(5000);
  const fetchMock = mockApi({
    'GET /me': ok(makeUser()),
    'POST /dialogs/delete': ok([]),
    'GET /dialogs/chunk': ({ url }) =>
      Response.json({
        data: range(1, 25)
          .slice(new URL(url).searchParams.get('offset') === '0' ? 0 : 20)
          .slice(0, 20)
          .map(makeDialog),
      }),
  });
  renderApp('/dialogs');
  await screen.findByText('Text 20');

  await userEvent.click(screen.getAllByTitle('Delete')[0] as HTMLElement);
  await userEvent.click(screen.getByRole('button', { name: 'Yes' }));
  await screen.findByRole('button', { name: 'restore' });
  act(() => void window.dispatchEvent(new Event('scroll')));
  expect(offsets(fetchMock).filter((offset) => offset !== '0')).toEqual([]);

  stubScrollHeight(500);
  act(() => void window.dispatchEvent(new Event('scroll')));

  await screen.findByText('Text 25');
  expect(offsets(fetchMock).at(-1)).toBe('19');
  Reflect.deleteProperty(document.documentElement, 'scrollHeight');
});

test('limits a long message', () => {
  expect(limitText('a'.repeat(190))).toHaveLength(190);
  expect(limitText('a'.repeat(191))).toBe(`${'a'.repeat(189)}...`);
});
