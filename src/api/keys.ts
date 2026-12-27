/** Keys of the TanStack Query cache. A key that starts with another one is invalidated together with it. */
export const keys = {
  me: ['me'] as const,
  profile: (id: number) => ['profiles', id] as const,
  dialogs: ['dialogs'] as const,
  dialog: (id: number) => ['dialog', id] as const,
  messages: (dialogId: number) => ['messages', dialogId] as const,
  messageSearch: (dialogId: number, text: string) =>
    ['messages', dialogId, 'search', text] as const,
};
