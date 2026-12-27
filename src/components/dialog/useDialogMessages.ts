import { useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { allItems } from '@/api/chunks';
import { messageSearchQuery, messagesQuery } from '@/api/messages';
import { useLoadOnScroll } from '@/lib/useLoadOnScroll';

/** All messages of the dialog, or the found ones if there are any. */
export function useDialogMessages(dialogId: number, searchText: string | null) {
  const allQuery = useInfiniteQuery(messagesQuery(dialogId));
  const searchQuery = useInfiniteQuery(messageSearchQuery(dialogId, searchText));
  const all = useMemo(() => allQuery.data && allItems(allQuery.data), [allQuery.data]);
  const found = useMemo(() => searchQuery.data && allItems(searchQuery.data), [searchQuery.data]);

  const hasFound = found !== undefined && found.length > 0;
  const messages = hasFound ? found : all;
  const query = hasFound ? searchQuery : allQuery;
  useLoadOnScroll({ edge: 'top', query });

  return {
    messages,
    listName: hasFound ? `search:${searchText}` : 'all',
    isNothingFound: found?.length === 0,
    error: allQuery.error,
    refetch: allQuery.refetch,
  };
}
