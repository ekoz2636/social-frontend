import { useQuery } from '@tanstack/react-query';
import { keys } from '@/api/keys';
import { fetchMe } from '@/api/session';
import type { User } from '@/api/types';

/** The current user, null for a guest. */
export function useMe() {
  return useQuery({
    queryKey: keys.me,
    queryFn: ({ signal }) => fetchMe(signal),
    staleTime: Infinity,
  });
}

/** The current user inside of RequireAuth. */
export function useCurrentUser(): User {
  const { data } = useMe();
  if (!data) {
    throw new Error('useCurrentUser is used outside of RequireAuth');
  }

  return data;
}
