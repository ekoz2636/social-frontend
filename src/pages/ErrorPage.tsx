import { ApiError, UNKNOWN_ERROR } from '@/api/errors';
import { ForbiddenPage } from '@/pages/ForbiddenPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { StatusPage } from '@/pages/StatusPage';

/** The page for data that could not be loaded. */
export function ErrorPage({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const { status, message } =
    error instanceof ApiError ? error : { status: 0, message: UNKNOWN_ERROR };

  if (status === 404) {
    return <NotFoundPage />;
  }
  if (status === 403) {
    return <ForbiddenPage />;
  }

  return (
    <StatusPage title="Error">
      <p>{message}</p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </StatusPage>
  );
}
