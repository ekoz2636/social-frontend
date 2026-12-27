import { Navigate } from 'react-router';
import { PROFILE_PATH } from '@/session/next';

/** A guest is sent further to the login page by RequireAuth. */
export function HomeRedirect() {
  return <Navigate to={PROFILE_PATH} replace />;
}
