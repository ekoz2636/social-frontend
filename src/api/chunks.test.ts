import { expect, test } from 'vitest';
import {
  addItem,
  allItems,
  type Chunks,
  nextOffset,
  removeItems,
  toChunk,
  updateItem,
} from '@/api/chunks';
import { range } from '@/lib/birthdate';

interface Item {
  id: number;
  isDeleted?: boolean;
}

function chunksOf(...pages: number[][]): Chunks<Item> {
  return { pages: pages.map((ids) => toChunk(ids.map((id) => ({ id })))), pageParams: [] };
}

function idsOf(chunks: Chunks<Item> | undefined): number[] | undefined {
  return chunks && allItems(chunks).map(({ id }) => id);
}

const full = chunksOf(range(1, 20));

test('the next chunk starts after all counted items', () => {
  const [page] = updateItem<Item>(3, { isDeleted: true })(full)?.pages ?? [];

  expect(nextOffset(full.pages)).toBe(20);
  expect(nextOffset(page ? [page] : [], ({ isDeleted }) => !isDeleted)).toBe(19);
});

test('a changed number of items does not change the end of the list', () => {
  const added = addItem<Item>({ id: 100 })(full);
  const removed = removeItems<Item>([1, 2])(full);
  const short = addItem<Item>({ id: 100 })(chunksOf(range(1, 19)));

  expect(nextOffset(added?.pages ?? [])).toBe(21);
  expect(nextOffset(removed?.pages ?? [])).toBe(18);
  expect(nextOffset(short?.pages ?? [])).toBeUndefined();
});

test('repeated items are shown once', () => {
  expect(idsOf(chunksOf([3, 2], [2, 1]))).toEqual([3, 2, 1]);
});

test('a new item is added once to the beginning', () => {
  const chunks = addItem<Item>({ id: 4 })(chunksOf([3, 2], [1]));

  expect(idsOf(chunks)).toEqual([4, 3, 2, 1]);
  expect(addItem<Item>({ id: 1 })(chunks)).toBe(chunks);
});

test('does not create a list that has not been loaded', () => {
  expect(addItem<Item>({ id: 1 })(undefined)).toBeUndefined();
  expect(removeItems<Item>([1])(undefined)).toBeUndefined();
});
