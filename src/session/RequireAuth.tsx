import { Navigate, Outlet, useLocation } from 'react-router';
import { ErrorPage } from '@/pages/ErrorPage';
import { loginPath, PROFILE_PATH } from '@/session/next';
import { useMe } from '@/session/useMe';

export function RequireAuth() {
  const { data: me, isPending, error, refetch } = useMe();
  const { pathname, search } = useLocation();

  if (isPending) {
    return null;
  }
  if (me === undefined) {
    return <ErrorPage error={error} onRetry={() => void refetch()} />;
  }
  if (me === null) {
    return <Navigate to={loginPath(pathname + search)} replace />;
  }
  // a deleted user can only restore the account, the profile page suggests it
  if (me.deletedAt !== null && pathname !== PROFILE_PATH) {
    return <Navigate to={PROFILE_PATH} replace />;
  }

  return <Outlet />;
}
