import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query';
import { nextOffset, toChunk } from '@/api/chunks';
import { api, unwrap } from '@/api/client';
import { keys } from '@/api/keys';

export const dialogsQuery = infiniteQueryOptions({
  queryKey: keys.dialogs,
  queryFn: async ({ pageParam, signal }) =>
    toChunk(
      await unwrap(api.GET('/dialogs/chunk', { params: { query: { offset: pageParam } }, signal })),
    ),
  initialPageParam: 0,
  // deleted dialogs stay on the page until it is left, but the server does not count them
  getNextPageParam: (_, chunks) => nextOffset(chunks, ({ deletedAt }) => deletedAt === null),
});

export function dialogQuery(id: number) {
  return queryOptions({
    queryKey: keys.dialog(id),
    queryFn: ({ signal }) => unwrap(api.GET('/dialogs/{id}', { params: { path: { id } }, signal })),
  });
}

export async function deleteDialog(id: number): Promise<void> {
  await api.POST('/dialogs/delete', { body: { id } });
}

export async function restoreDialog(id: number): Promise<void> {
  await api.POST('/dialogs/restore', { body: { id } });
}
