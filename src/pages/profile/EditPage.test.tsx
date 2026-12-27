import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { saveProfile } from '@/api/profile';
import { fail, makeUser, mockApi, ok, renderApp } from '@/test/app';

vi.mock('@/api/profile', { spy: true });

const URL = 'POST /profile/edit/save';

function save() {
  return userEvent.click(screen.getByRole('button', { name: 'Save' }));
}

/** jsdom and Node.js have different FormData classes, so the body is read as text. */
async function bodyOf(fetchMock: ReturnType<typeof mockApi>): Promise<string> {
  const request = fetchMock.mock.calls.find(([{ method }]) => method === 'POST')?.[0];

  return (await request?.clone().text()) ?? '';
}

function field(name: string, value: string): RegExp {
  return new RegExp(`name="${name}"\\r\\n\\r\\n${value}\\r\\n`);
}

test('saves the profile without a new avatar', async () => {
  const user = makeUser({ dayOfBirth: null, monthOfBirth: null, yearOfBirth: null });
  const fetchMock = mockApi({
    'GET /me': ok(user),
    [URL]: ok({ ...user, firstName: 'Hanna' }),
  });
  renderApp('/profile/edit');
  const firstName = await screen.findByLabelText('First name');

  await userEvent.clear(firstName);
  await userEvent.type(firstName, 'hanna');
  await save();

  expect((await screen.findByRole('status')).textContent).toBe('Profile has been saved');
  expect(screen.getByLabelText('First name')).toHaveProperty('value', 'Hanna');
  expect(screen.getByRole('button', { name: 'Hanna' })).toBeDefined();

  const body = await bodyOf(fetchMock);
  expect(body).toMatch(field('firstName', 'hanna'));
  expect(body).toMatch(field('dayOfBirth', ''));
  expect(body).toMatch(field('about', ''));
  expect(body).not.toContain('name="avatar"');
  expect(body).not.toContain('null');
});

test('uploads a new avatar', async () => {
  // Vitest cannot send a file of jsdom, so the request itself is replaced
  const avatar = '/storage/images/avatars/new.png';
  vi.mocked(saveProfile).mockResolvedValueOnce(makeUser({ avatar }));
  mockApi({ 'GET /me': ok(makeUser()) });
  renderApp('/profile/edit');
  const file = new File(['image'], 'photo.png', { type: 'image/png' });

  await userEvent.upload(await screen.findByLabelText('Avatar'), file);
  await save();

  await waitFor(() =>
    expect(screen.getByRole('img', { name: 'current account avatar' }).getAttribute('src')).toBe(
      avatar,
    ),
  );
  expect(saveProfile).toHaveBeenLastCalledWith(
    expect.objectContaining({ firstName: 'Anna', dayOfBirth: 6 }),
    file,
  );
  expect(screen.getByLabelText('Avatar')).toHaveProperty('value', '');
});

test('shows validation errors and keeps the entered values', async () => {
  const errors = { firstName: ['Too short.'], date: ['Date of birth is invalid.'] };
  mockApi({ 'GET /me': ok(makeUser()), [URL]: fail(422, { message: 'Invalid.', errors }) });
  renderApp('/profile/edit');

  await userEvent.type(await screen.findByLabelText('Lastname'), '!');
  await save();

  expect((await screen.findByRole('alert')).textContent).toBe(
    'Too short.Date of birth is invalid.',
  );
  expect(screen.getByLabelText('Lastname')).toHaveProperty('value', 'Sender!');
});
