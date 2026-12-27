import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { answer } from '@/components/confirm';
import { toastStore } from '@/components/toasts';

afterEach(() => {
  cleanup();
  answer(false);
  toastStore.update(() => []);
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
