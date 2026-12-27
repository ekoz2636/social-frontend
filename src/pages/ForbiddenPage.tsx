import { Link } from 'react-router';
import { StatusPage } from '@/pages/StatusPage';

export function ForbiddenPage() {
  return (
    <StatusPage title="Access denied">
      <Link to="/">Go to the main page</Link>
    </StatusPage>
  );
}
