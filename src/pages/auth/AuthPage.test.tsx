import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { keys } from '@/api/keys';
import { fail, makeUser, mockApi, ok, renderApp } from '@/test/app';

const type = (placeholder: string, text: string) => userEvent.type(visibleInput(placeholder), text);

/** The form of the other tab stays in the document but it is hidden. */
function visibleInput(placeholder: string): HTMLElement {
  const input = screen
    .getAllByPlaceholderText(placeholder)
    .find((element) => element.closest('[hidden]') === null);
  if (!input) {
    throw new Error(`There is no visible input "${placeholder}"`);
  }

  return input;
}

async function submitLogin() {
  await type('Email', 'anna@e2e.test');
  await type('Password', 'secret');
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

test('logs in and returns to the requested page', async () => {
  const fetchMock = mockApi({ 'GET /me': fail(401), 'POST /auth/login': ok(makeUser()) });
  const { location, queryClient } = renderApp('/profile/settings');
  await screen.findByRole('button', { name: 'Sign in' });
  queryClient.setQueryData(keys.profile(5), makeUser({ id: 5 }));

  await submitLogin();

  await waitFor(() => expect(location()).toBe('/profile/settings'));
  const request = fetchMock.mock.calls.at(-1)?.[0];
  expect(await request?.json()).toEqual({ email: 'anna@e2e.test', password: 'secret' });
  expect(queryClient.getQueryData(keys.profile(5))).toBeUndefined();
});

test('shows the error of login and keeps the entered values', async () => {
  const errors = { email: ['Incorrect login or password.'] };
  mockApi({
    'GET /me': fail(401),
    'POST /auth/login': fail(422, { message: 'Incorrect.', errors }),
  });
  const { location } = renderApp('/login');
  await screen.findByRole('button', { name: 'Sign in' });

  await submitLogin();

  expect((await screen.findByRole('alert')).textContent).toBe('Incorrect login or password.');
  expect(location()).toBe('/login');
  expect(visibleInput('Email')).toHaveProperty('value', 'anna@e2e.test');
});

test('switches the tabs and keeps the values and the address to return to', async () => {
  mockApi({ 'GET /me': fail(401) });
  const { location } = renderApp('/login?next=%2Fdialogs');
  await screen.findByRole('button', { name: 'Sign in' });
  await type('Email', 'anna@e2e.test');

  await userEvent.click(screen.getByRole('link', { name: 'Register' }));

  expect(location()).toBe('/register?next=%2Fdialogs');
  expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull();
  await type('Your first name', 'Anna');

  await userEvent.click(screen.getByRole('link', { name: 'Login' }));
  expect(visibleInput('Email')).toHaveProperty('value', 'anna@e2e.test');
  await userEvent.click(screen.getByRole('link', { name: 'Register' }));
  expect(visibleInput('Your first name')).toHaveProperty('value', 'Anna');
});

test('registers a user', async () => {
  const fetchMock = mockApi({ 'GET /me': fail(401), 'POST /auth/register': ok(makeUser()) });
  const { location } = renderApp('/register');
  await screen.findByRole('button', { name: 'Sign up' });

  await type('Your first name', 'Anna');
  await type('Your last name', 'Sender');
  await userEvent.selectOptions(screen.getByTitle('Day of birth'), '6');
  await userEvent.selectOptions(screen.getByTitle('Month of birth'), 'June');
  await type('Email', 'anna@e2e.test');
  await type('Password', 'secret');
  await type('Confirm your password', 'secret');
  await userEvent.click(screen.getByRole('button', { name: 'Sign up' }));

  await waitFor(() => expect(location()).toBe('/profile'));
  expect(await fetchMock.mock.calls.at(-1)?.[0].json()).toEqual({
    firstName: 'Anna',
    lastName: 'Sender',
    dayOfBirth: 6,
    monthOfBirth: 6,
    yearOfBirth: null,
    email: 'anna@e2e.test',
    password: 'secret',
    password_confirmation: 'secret',
  });
});
