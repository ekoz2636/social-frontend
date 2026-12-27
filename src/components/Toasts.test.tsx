import { act, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { ApiError, UNKNOWN_ERROR } from '@/api/errors';
import { Toasts } from '@/components/Toasts';
import { showError, showInfo, showNotice, TOAST_LIFETIME } from '@/components/toasts';

test('hides every message 5 seconds after it appeared', () => {
  vi.useFakeTimers();
  render(<Toasts />);

  act(() => showInfo('Saved'));
  act(() => vi.advanceTimersByTime(TOAST_LIFETIME - 1000));
  act(() => showNotice('Attention'));
  act(() => vi.advanceTimersByTime(1000));

  expect(screen.queryByText('Saved')).toBeNull();
  expect(screen.getByText('Attention')).toBeDefined();
});

test('the timer of a replaced message does not hide the new one', () => {
  vi.useFakeTimers();
  render(<Toasts />);

  act(() => showInfo('First'));
  act(() => vi.advanceTimersByTime(TOAST_LIFETIME - 1000));
  act(() => showInfo('Second'));
  expect(screen.queryByText('First')).toBeNull();
  act(() => vi.advanceTimersByTime(1000));

  expect(screen.getByText('Second')).toBeDefined();
});

test.each([
  [
    new ApiError({ status: 422, message: 'Invalid', errors: { a: ['One', 'Two'], b: ['Three'] } }),
    'OneTwoThree',
  ],
  [new ApiError({ status: 404, message: 'Not found' }), 'Not found'],
  [new TypeError('x is undefined'), UNKNOWN_ERROR],
])('shows the messages of an error', (error, text) => {
  render(<Toasts />);

  act(() => showError(error));

  expect(screen.getByRole('alert').textContent).toBe(text);
});
