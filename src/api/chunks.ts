import type { InfiniteData } from '@tanstack/react-query';

/** The backend gives lists in parts of this size. */
export const CHUNK_SIZE = 20;

export interface Chunk<T> {
  items: T[];
  isLast: boolean;
}

export type Chunks<T> = InfiniteData<Chunk<T>, number>;

interface Item {
  id: number;
}

export function toChunk<T>(items: T[]): Chunk<T> {
  return { items, isLast: items.length < CHUNK_SIZE };
}

/**
 * The offset of the next chunk is the number of loaded items that the server still counts.
 * Returns undefined if everything is loaded.
 */
export function nextOffset<T>(
  chunks: Chunk<T>[],
  isCounted: (item: T) => boolean = () => true,
): number | undefined {
  return chunks.at(-1)?.isLast
    ? undefined
    : chunks.flatMap(({ items }) => items).filter(isCounted).length;
}

/** The server list moves when something is added to its beginning, then the next chunk repeats loaded items. */
export function allItems<T extends Item>({ pages }: Chunks<T>): T[] {
  const items = new Map<number, T>();
  for (const item of pages.flatMap((page) => page.items)) {
    if (!items.has(item.id)) {
      items.set(item.id, item);
    }
  }

  return [...items.values()];
}

type Update<T> = (chunks: Chunks<T> | undefined) => Chunks<T> | undefined;

function changeItems<T>(change: (items: T[], page: number) => T[]): Update<T> {
  return (chunks) =>
    chunks && {
      ...chunks,
      pages: chunks.pages.map((page, index) => ({ ...page, items: change(page.items, index) })),
    };
}

/** Adds the newest item, does nothing if it is already there. */
export function addItem<T extends Item>(item: T): Update<T> {
  return (chunks) => {
    const exists = chunks && allItems(chunks).some(({ id }) => id === item.id);

    return exists
      ? chunks
      : changeItems<T>((items, page) => (page === 0 ? [item, ...items] : items))(chunks);
  };
}

export function removeItems<T extends Item>(ids: number[]): Update<T> {
  return changeItems((items) => items.filter(({ id }) => !ids.includes(id)));
}

export function updateItem<T extends Item>(id: number, changes: Partial<T>): Update<T> {
  return changeItems((items) =>
    items.map((item) => (item.id === id ? { ...item, ...changes } : item)),
  );
}
