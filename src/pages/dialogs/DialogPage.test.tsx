import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import type { Message } from '@/api/types';
import type { MessageSentEvent } from '@/realtime/IncomingMessages';
import { fail, makeUser, mockApi, ok, renderApp } from '@/test/app';

const echo = vi.hoisted(() => ({
  channels: [] as string[],
  send: (() => {}) as (payload: unknown) => void,
}));

vi.mock('@laravel/echo-react', () => ({
  echoIsConfigured: () => true,
  useEcho: (channel: string, event: string, callback: (payload: unknown) => void) => {
    echo.channels.push(`${channel} ${event}`);
    echo.send = callback;
  },
}));

const DATE = '2020-03-04T12:00:00.000000Z';
const partner = {
  id: 5,
  firstName: 'Paul',
  lastName: 'Public',
  avatar: '/a.png',
  visibilityMode: 2,
};

function makeMessage(id: number, changes: Partial<Message> = {}): Message {
  const text = `Message ${id}`;

  return { id, type: false, text, readAt: null, createdAt: DATE, updatedAt: DATE, ...changes };
}

function open(handlers: Parameters<typeof mockApi>[0] = {}) {
  const fetchMock = mockApi({
    'GET /me': ok(makeUser()),
    'GET /dialogs/12': ok({ id: 12, partner, channel: 'dialog.12.13' }),
    'GET /messages/chunk': ok([makeMessage(3, { type: true }), makeMessage(2), makeMessage(1)]),
    ...handlers,
  });
  renderApp('/dialogs/12');

  return {
    requests: (path: string) =>
      fetchMock.mock.calls
        .map(([request]) => request)
        .filter(({ url }) => new URL(url).pathname === `/api${path}`),
  };
}

function texts(): string[] {
  return screen
    .queryAllByRole('checkbox', { name: /^Select message: / })
    .map((button) => (button.getAttribute('aria-label') ?? '').replace('Select message: ', ''));
}

function item(text: string): HTMLElement {
  return screen.getByText(text).closest('li') as HTMLElement;
}

async function search(text: string) {
  await userEvent.click(screen.getByTitle('Search in dialog'));
  await userEvent.type(screen.getByPlaceholderText('Search...'), `${text}{Enter}`);
}

beforeEach(() => {
  echo.channels = [];
  vi.spyOn(window, 'scrollTo').mockReturnValue(undefined);
  vi.spyOn(window, 'scrollBy').mockReturnValue(undefined);
});

test('shows the messages from old to new with their authors', async () => {
  open();
  await screen.findByText('Message 3');

  expect(texts()).toEqual(['Message 1', 'Message 2', 'Message 3']);
  expect(within(item('Message 1')).getAllByRole('link')[0]?.getAttribute('href')).toBe(
    '/profile/5',
  );
  expect(within(item('Message 3')).getAllByRole('link')[0]?.getAttribute('href')).toBe(
    '/profile/7',
  );
  expect(document.title).toBe('Messages from Paul Public | Social');
  expect(window.scrollTo).toHaveBeenCalled();
});

test.each([
  [403, 'Access denied'],
  [404, 'Page not found'],
])('shows the page for the status %i', async (status, title) => {
  open({ 'GET /dialogs/12': fail(status) });

  await screen.findByRole('heading', { name: title });
});

test('sends a message by Enter and by the button', async () => {
  let id = 10;
  const { requests } = open({
    'POST /messages/send': async (request) => {
      const { text } = (await request.clone().json()) as { text: string };
      return Response.json({ data: makeMessage(++id, { type: true, text }) }, { status: 201 });
    },
  });
  const input = await screen.findByPlaceholderText('Write message...');

  await userEvent.type(input, '   {Enter}');
  expect(requests('/messages/send')).toHaveLength(0);

  await userEvent.clear(input);
  await userEvent.type(input, 'first{Enter}');
  await screen.findByText('first');
  expect(input).toHaveProperty('value', '');
  await userEvent.type(input, 'second');
  await userEvent.click(screen.getByRole('button', { name: 'Send' }));
  await screen.findByText('second');

  expect(texts().slice(-2)).toEqual(['first', 'second']);
  expect(await requests('/messages/send')[0]?.json()).toEqual({ dialogId: 12, text: 'first' });
});

test('shows the error of sending and keeps the text', async () => {
  open({ 'POST /messages/send': fail(500, { message: 'Server Error' }) });
  const input = await screen.findByPlaceholderText('Write message...');

  await userEvent.type(input, 'hello{Enter}');

  expect((await screen.findByRole('alert')).textContent).toBe('Server Error');
  expect(input).toHaveProperty('value', 'hello');
});

test('listens to the channel that appears after the first message', async () => {
  let channel: string | null = null;
  open({
    'GET /dialogs/12': () => Response.json({ data: { id: 12, partner, channel } }),
    'GET /messages/chunk': ok([]),
    'POST /messages/send': () => {
      channel = 'dialog.12.13';
      return Response.json({ data: makeMessage(1, { type: true }) }, { status: 201 });
    },
  });
  await screen.findByText('There are no messages yet.');
  expect(echo.channels).toEqual([]);

  await userEvent.type(screen.getByPlaceholderText('Write message...'), 'hello{Enter}');

  await screen.findByText('Message 1');
  await waitFor(() => expect(echo.channels).toContain('dialog.12.13 .message-sent'));
});

test('receives a message of the partner once', async () => {
  open();
  await screen.findByText('Message 3');
  const receive = (id: number, dialogId: number) => {
    const receiverMessage = { id, dialogId, ownerId: 7, text: `Received ${id}`, createdAt: DATE };
    act(() => echo.send({ receiverMessage } satisfies MessageSentEvent));
  };

  receive(20, 12);
  receive(20, 12);
  receive(21, 13);

  await screen.findByText('Received 20');
  expect(texts()).toEqual(['Message 1', 'Message 2', 'Message 3', 'Received 20']);
});

test('deletes the selected messages', async () => {
  const { requests } = open({ 'POST /messages/delete': ok([]) });
  await screen.findByText('Message 3');

  await userEvent.click(screen.getByText('Message 1'));
  expect(screen.getByText('1 message')).toBeDefined();
  await userEvent.click(screen.getByRole('checkbox', { name: 'Select message: Message 2' }));
  expect(screen.getByText('2 messages')).toBeDefined();
  await userEvent.click(screen.getByTitle('delete'));

  await waitFor(() => expect(texts()).toEqual(['Message 3']));
  expect(await requests('/messages/delete')[0]?.json()).toEqual({ ids: [1, 2] });
  expect(screen.getByRole('link', { name: 'Back' })).toBeDefined();
});

test('clears the selection', async () => {
  open();
  await userEvent.click(await screen.findByText('Message 1'));

  await userEvent.click(screen.getByTitle('unmark'));

  expect(screen.queryByText('1 message')).toBeNull();
  expect(texts()).toHaveLength(3);
});

test('deletes a found message that is not among the loaded ones', async () => {
  const { requests } = open({
    'GET /messages/search': ok([makeMessage(100, { text: 'xylophone' }), makeMessage(2)]),
    'POST /messages/delete': ok([]),
  });
  await screen.findByText('Message 3');

  await search('xylophone');
  await waitFor(() => expect(texts()).toEqual(['Message 2', 'xylophone']));
  expect(new URL(requests('/messages/search')[0]?.url ?? '').searchParams.get('text')).toBe(
    'xylophone',
  );

  await userEvent.click(screen.getByText('xylophone'));
  await userEvent.click(screen.getByText('Message 2'));
  await userEvent.click(screen.getByTitle('delete'));

  // the search is still open, there is nothing left in its result, so all messages are shown
  await waitFor(() => expect(texts()).toEqual(['Message 1', 'Message 3']));
  expect(screen.getByPlaceholderText('Search...')).toHaveProperty('value', 'xylophone');

  await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen.getByRole('link', { name: 'Back' })).toBeDefined();
});

test('marks the search that has found nothing', async () => {
  open({ 'GET /messages/search': ok([]) });
  await screen.findByText('Message 3');

  await search('nothing');

  await waitFor(() =>
    expect(screen.getByPlaceholderText('Search...').getAttribute('aria-invalid')).toBe('true'),
  );
  expect(texts()).toHaveLength(3);
});
