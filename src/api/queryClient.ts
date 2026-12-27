import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/api/errors';
import { keys } from '@/api/keys';
import { showError } from '@/components/toasts';

const MAX_RETRIES = 2;

function isClientError(error: Error): boolean {
  return error instanceof ApiError && error.status >= 400 && error.status < 500;
}

export function createQueryClient(): QueryClient {
  // the session can end or the account can be deleted in another tab, the guards react to the change of "me"
  function syncSession(error: Error): void {
    if (!(error instanceof ApiError)) {
      return;
    }
    if (error.status === 401) {
      queryClient.setQueryData(keys.me, null);
    } else if (error.code === 'account_deleted') {
      void queryClient.invalidateQueries({ queryKey: keys.me });
    }
  }

  const queryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        syncSession(error);
        // without data the page shows the error itself
        if (query.state.data !== undefined) {
          showError(error);
        }
      },
    }),
    mutationCache: new MutationCache({
      onError: (error) => {
        syncSession(error);
        showError(error);
      },
    }),
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        retry: (failures, error) => !isClientError(error) && failures < MAX_RETRIES,
      },
    },
  });

  return queryClient;
}
