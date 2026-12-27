import { useRouteError } from 'react-router';
import { ErrorPage } from '@/pages/ErrorPage';

/** Is shown if a component has thrown an error. */
export function RouteErrorPage() {
  return <ErrorPage error={useRouteError()} onRetry={() => window.location.reload()} />;
}
