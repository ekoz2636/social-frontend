import type { QueryClient } from '@tanstack/react-query';
import { api, unwrap } from '@/api/client';
import { ApiError } from '@/api/errors';
import { keys } from '@/api/keys';
import type { LoginData, RegisterData, User } from '@/api/types';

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

export function login(body: LoginData): Promise<User> {
  return unwrap(api.POST('/auth/login', { body }));
}

export function register(body: RegisterData): Promise<User> {
  return unwrap(api.POST('/auth/register', { body }));
}

export async function logout(): Promise<void> {
  await api.POST('/auth/logout');
}

/** Drops the data of the previous user: a session can end without a reload of the page. */
export function startSession(queryClient: QueryClient, user: User): void {
  queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== keys.me[0] });
  queryClient.setQueryData(keys.me, user);
}
