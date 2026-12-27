import { Navigate, Outlet, useLocation } from 'react-router';
import { nextPath } from '@/session/next';
import { useMe } from '@/session/useMe';

export function GuestOnly() {
  const { data: me, isPending } = useMe();
  const { search } = useLocation();

  if (isPending) {
    return null;
  }

  return me ? <Navigate to={nextPath(search)} replace /> : <Outlet />;
}
