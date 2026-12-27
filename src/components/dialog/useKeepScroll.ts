import { useLayoutEffect, useRef } from 'react';

interface Snapshot {
  listName: string;
  ids: number[];
  height: number;
}

/**
 * Shows the end of the list when it is opened or gets a new message.
 * Keeps the visible messages in their place when older ones are added above them.
 */
export function useKeepScroll(listName: string, ids: number[]): void {
  const previous = useRef<Snapshot>(null);

  useLayoutEffect(() => {
    const first = ids[0];
    const last = ids.at(-1);
    if (first === undefined || last === undefined) {
      previous.current = null;
      return;
    }

    const before = previous.current;
    const height = document.documentElement.scrollHeight;
    if (before?.listName !== listName || !before.ids.includes(last)) {
      window.scrollTo({ top: height });
    } else if (!before.ids.includes(first)) {
      window.scrollBy({ top: height - before.height });
    }
    previous.current = { listName, ids, height };
  }, [listName, ids]);
}
