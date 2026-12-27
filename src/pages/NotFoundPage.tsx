import { Link } from 'react-router';
import { StatusPage } from '@/pages/StatusPage';

export function NotFoundPage() {
  return (
    <StatusPage title="Page not found">
      <Link to="/">Go to the main page</Link>
    </StatusPage>
  );
}
