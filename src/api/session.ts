import { api, unwrap } from '@/api/client';
import { ApiError } from '@/api/errors';
import type { User } from '@/api/types';

/** Returns null for a guest. */
export async function fetchMe(signal?: AbortSignal): Promise<User | null> {
  try {
    return await unwrap(api.GET('/me', { signal }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

export async function logout(): Promise<void> {
  await api.POST('/auth/logout');
}
