import { Store } from '@/lib/store';

export interface Confirmation {
  title: string;
  text: string;
  resolve: (confirmed: boolean) => void;
}

export const confirmStore = new Store<Confirmation | null>(null);

/** Closes the window. Every closing gives an answer, so the code that waits for it never hangs. */
export function answer(confirmed: boolean): void {
  const confirmation = confirmStore.get();
  confirmStore.update(() => null);
  confirmation?.resolve(confirmed);
}

export function confirm(text: string, title = 'Are you sure?'): Promise<boolean> {
  answer(false);

  return new Promise((resolve) => confirmStore.update(() => ({ title, text, resolve })));
}
