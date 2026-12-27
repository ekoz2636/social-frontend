import { infiniteQueryOptions } from '@tanstack/react-query';
import { nextOffset, toChunk } from '@/api/chunks';
import { api, unwrap } from '@/api/client';
import { keys } from '@/api/keys';
import type { Message } from '@/api/types';

/** The newest messages come first. They are loaded anew each time the dialog is opened. */
export function messagesQuery(dialogId: number) {
  return infiniteQueryOptions({
    queryKey: keys.messages(dialogId),
    queryFn: async ({ pageParam: offset, signal }) =>
      toChunk(
        await unwrap(
          api.GET('/messages/chunk', { params: { query: { dialogId, offset } }, signal }),
        ),
      ),
    initialPageParam: 0,
    getNextPageParam: (_, chunks) => nextOffset(chunks),
    gcTime: 0,
  });
}

export function messageSearchQuery(dialogId: number, text: string | null) {
  return infiniteQueryOptions({
    queryKey: keys.messageSearch(dialogId, text ?? ''),
    queryFn: async ({ pageParam: offset, signal }) =>
      toChunk(
        await unwrap(
          api.GET('/messages/search', {
            params: { query: { dialogId, text: text ?? '', offset } },
            signal,
          }),
        ),
      ),
    initialPageParam: 0,
    getNextPageParam: (_, chunks) => nextOffset(chunks),
    enabled: text !== null,
    gcTime: 0,
  });
}

export function sendMessage(dialogId: number, text: string): Promise<Message> {
  return unwrap(api.POST('/messages/send', { body: { dialogId, text } }));
}

export async function deleteMessages(ids: number[]): Promise<void> {
  await api.POST('/messages/delete', { body: { ids } });
}
