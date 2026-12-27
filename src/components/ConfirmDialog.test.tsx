import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { confirm } from '@/components/confirm';
import { ConfirmDialog } from '@/components/ConfirmDialog';

function ask(text = 'Delete it?'): Promise<boolean> {
  let result = Promise.resolve(false);
  act(() => {
    result = confirm(text);
  });

  return result;
}

test.each([
  ['Yes', true],
  ['No', false],
  ['Close', false],
])('answers with the button %s', async (button, expected) => {
  render(<ConfirmDialog />);
  const result = ask();
  expect(screen.getByRole('dialog', { name: 'Are you sure?' }).textContent).toContain('Delete it?');

  await userEvent.click(screen.getByRole('button', { name: button }));

  await expect(result).resolves.toBe(expected);
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('Escape means "No"', async () => {
  render(<ConfirmDialog />);
  const result = ask();

  await userEvent.keyboard('{Escape}');

  await expect(result).resolves.toBe(false);
});

test('a new question answers "No" to the previous one', async () => {
  render(<ConfirmDialog />);
  const first = ask('First?');
  void ask('Second?');

  await expect(first).resolves.toBe(false);
  expect(screen.getByText('Second?')).toBeDefined();
});
