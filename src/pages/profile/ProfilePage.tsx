import { useParams } from 'react-router';
import { PageTitle } from '@/components/PageTitle';
import { useIdParam } from '@/lib/useIdParam';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { useCurrentUser } from '@/session/useMe';

export function ProfilePage() {
  const me = useCurrentUser();
  const { id: param } = useParams();
  const id = useIdParam();
  if (param !== undefined && id === null) {
    return <NotFoundPage />;
  }

  return (
    <>
      <PageTitle title={`${me.firstName} ${me.lastName}`} />
      <h1>Profile {id ?? me.id}</h1>
    </>
  );
}
