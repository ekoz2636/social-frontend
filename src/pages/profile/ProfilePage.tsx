import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { keys } from '@/api/keys';
import { fetchProfile } from '@/api/profile';
import type { User } from '@/api/types';
import { DeletedProfile } from '@/components/profile/DeletedProfile';
import { ProfileCard } from '@/components/profile/ProfileCard';
import { useIdParam } from '@/lib/useIdParam';
import { ErrorPage } from '@/pages/ErrorPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { useCurrentUser } from '@/session/useMe';

function Profile({ user, isOwn = false }: { user: User; isOwn?: boolean }) {
  const Component = user.deletedAt === null ? ProfileCard : DeletedProfile;

  return <Component user={user} isOwn={isOwn} />;
}

function OtherProfile({ id }: { id: number }) {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: keys.profile(id),
    queryFn: ({ signal }) => fetchProfile(id, signal),
  });

  if (isPending) {
    return null;
  }

  return data ? (
    <Profile user={data} />
  ) : (
    <ErrorPage error={error} onRetry={() => void refetch()} />
  );
}

export function ProfilePage() {
  const me = useCurrentUser();
  const { id: param } = useParams();
  const id = useIdParam();

  if (param === undefined || id === me.id) {
    return <Profile user={me} isOwn />;
  }

  return id === null ? <NotFoundPage /> : <OtherProfile id={id} />;
}
