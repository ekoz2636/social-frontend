import { ApiError, UNKNOWN_ERROR } from '@/api/errors';
import { Store } from '@/lib/store';

export type ToastType = 'info' | 'notice' | 'errors';

export interface Toast {
  id: number;
  type: ToastType;
  messages: string[];
}

export const TOAST_LIFETIME = 5000;

export const toastStore = new Store<Toast[]>([]);
let lastId = 0;

/** Shows a message for 5 seconds, it replaces the previous message of the same type. */
function show(type: ToastType, messages: string[]): void {
  const id = ++lastId;
  toastStore.update((toasts) => [
    ...toasts.filter((toast) => toast.type !== type),
    { id, type, messages },
  ]);
  setTimeout(
    () => toastStore.update((toasts) => toasts.filter((toast) => toast.id !== id)),
    TOAST_LIFETIME,
  );
}

export function showInfo(message: string): void {
  show('info', [message]);
}

export function showNotice(message: string): void {
  show('notice', [message]);
}

export function showErrors(messages: string[]): void {
  show('errors', messages);
}

/** Shows all validation messages of the error, or its general message if there are none. */
export function showError(error: Error): void {
  if (!(error instanceof ApiError)) {
    showErrors([UNKNOWN_ERROR]);
    return;
  }
  const messages = Object.values(error.errors).flat();
  showErrors(messages.length > 0 ? messages : [error.message]);
}
