import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { fail, makeUser, mockApi, ok, renderApp } from '@/test/app';

const SAVE = 'POST /profile/settings/save';
const CHANGE_PASSWORD = 'POST /profile/settings/change-password';

async function open(handlers: Parameters<typeof mockApi>[0]) {
  const fetchMock = mockApi({ 'GET /me': ok(makeUser()), ...handlers });
  const app = renderApp('/profile/settings');
  await screen.findByRole('button', { name: 'Save' });

  return {
    ...app,
    posts: () =>
      fetchMock.mock.calls.map(([request]) => request).filter((r) => r.method === 'POST'),
  };
}

async function fillPasswords(current: string, next: string, confirmation: string) {
  const values = {
    'Current password': current,
    'New password': next,
    'Confirm new password': confirmation,
  };
  for (const [placeholder, value] of Object.entries(values)) {
    if (value !== '') {
      await userEvent.type(screen.getByPlaceholderText(placeholder), value);
    }
  }
}

function save() {
  return userEvent.click(screen.getByRole('button', { name: 'Save' }));
}

test('does not send the hidden email', async () => {
  const { posts } = await open({ [SAVE]: ok(makeUser({ visibilityMode: 1 })) });
  expect(screen.getByLabelText('Change email')).toMatchObject({
    value: '',
    placeholder: 'an***@e**.test',
  });

  await userEvent.selectOptions(screen.getByLabelText('Visibility mode'), 'Private');
  await save();

  expect((await screen.findByRole('status')).textContent).toBe('Settings have been saved');
  expect(posts()).toHaveLength(1);
  expect(await posts()[0]?.json()).toEqual({ email: null, visibilityMode: 1 });
  expect(screen.getByLabelText('Visibility mode')).toHaveProperty('value', '1');
});

test('changes the email and the password', async () => {
  const { posts } = await open({
    [SAVE]: ok(makeUser({ email: 'ne***@e**.test' })),
    [CHANGE_PASSWORD]: ok(makeUser()),
  });

  await userEvent.type(screen.getByLabelText('Change email'), 'new@e2e.test');
  await fillPasswords('old-password', 'new-password', 'new-password');
  await save();

  await screen.findByRole('status');
  expect(await posts()[0]?.json()).toEqual({ email: 'new@e2e.test', visibilityMode: 2 });
  expect(await posts()[1]?.json()).toEqual({
    password: 'old-password',
    new_password: 'new-password',
    new_password_confirmation: 'new-password',
  });
  expect(screen.getByPlaceholderText('New password')).toHaveProperty('value', '');
  expect(screen.getByLabelText('Change email')).toMatchObject({
    value: '',
    placeholder: 'ne***@e**.test',
  });
});

test.each([
  ['old', 'new-password', 'other', 'Password confirmation is incorrect'],
  ['', 'new-password', 'new-password', 'Current password is required'],
  ['same', 'same', 'same', 'New password must not be the same as current password'],
])('checks the passwords "%s", "%s", "%s"', async (current, next, confirmation, error) => {
  const { posts } = await open({});

  await fillPasswords(current, next, confirmation);
  await save();

  expect((await screen.findByRole('alert')).textContent).toBe(error);
  expect(posts()).toHaveLength(0);
});

test('does not report success if the password was not changed', async () => {
  const errors = { password: ['Current password is incorrect.'] };
  await open({
    [SAVE]: ok(makeUser()),
    [CHANGE_PASSWORD]: fail(422, { message: 'Invalid.', errors }),
  });

  await fillPasswords('wrong', 'new-password', 'new-password');
  await save();

  expect((await screen.findByRole('alert')).textContent).toBe('Current password is incorrect.');
  expect(screen.queryByRole('status')).toBeNull();
});

test('deletes the profile after a confirmation', async () => {
  const deletedAt = '2026-12-01T00:00:00.000000Z';
  const { location, posts } = await open({ 'POST /profile/delete': ok(makeUser({ deletedAt })) });
  const button = screen.getByRole('button', { name: 'Delete profile' });

  await userEvent.click(button);
  await userEvent.click(screen.getByRole('button', { name: 'No' }));
  expect(posts()).toHaveLength(0);

  await userEvent.click(button);
  await userEvent.click(screen.getByRole('button', { name: 'Yes' }));

  await waitFor(() => expect(location()).toBe('/profile'));
  await screen.findByRole('button', { name: 'Restore account' });
});
