import { expect, test } from 'vitest';
import {
  type DialogAction,
  dialogReducer,
  getMode,
  INITIAL_STATE,
} from '@/components/dialog/dialogReducer';

function run(...actions: DialogAction[]) {
  return actions.reduce(dialogReducer, INITIAL_STATE);
}

const search: DialogAction = { type: 'searched', text: 'word' };
const toggle = (id: number): DialogAction => ({ type: 'messageToggled', id });

test('selects and deselects messages', () => {
  expect(run(toggle(1), toggle(2)).selectedIds).toEqual([1, 2]);
  expect(run(toggle(1), toggle(2), toggle(1)).selectedIds).toEqual([2]);
  expect(getMode(run(toggle(1)))).toBe('manage');
});

test.each<[string, DialogAction[], string]>([
  ['default', [], 'default'],
  ['search', [{ type: 'searchOpened' }, search], 'search'],
])('returns to the mode "%s" when the selection is cleared', (_, actions, mode) => {
  expect(getMode(run(...actions, toggle(1), toggle(1)))).toBe(mode);
  expect(getMode(run(...actions, toggle(1), { type: 'selectionCleared' }))).toBe(mode);
});

test('keeps the search text while messages are selected', () => {
  expect(run(search, toggle(1), { type: 'selectionCleared' }).searchText).toBe('word');
});

test('a new search clears the selection, the end of the search clears everything', () => {
  expect(run(toggle(1), search).selectedIds).toEqual([]);
  expect(run(search, toggle(1), { type: 'searchClosed' })).toEqual(INITIAL_STATE);
});
