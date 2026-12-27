import { useMutation, useQueryClient } from '@tanstack/react-query';
import { keys } from '@/api/keys';
import { restoreProfile } from '@/api/profile';
import type { User } from '@/api/types';
import { PageTitle } from '@/components/PageTitle';
import { showInfo } from '@/components/toasts';
import '@/components/profile/DeletedProfile.css';

function RestoreButton() {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: restoreProfile,
    onSuccess: (user) => {
      queryClient.setQueryData(keys.me, user);
      showInfo('The profile has been restored.');
    },
  });

  return (
    <button
      type="button"
      className="profile-deleted__restore"
      disabled={isPending}
      onClick={() => mutate()}
    >
      Restore account
    </button>
  );
}

export function DeletedProfile({ user, isOwn }: { user: User; isOwn: boolean }) {
  return (
    <div className="profile-deleted">
      <PageTitle title="(Deleted account)" />
      <img className="profile-deleted__avatar" src={user.avatar} alt="Deleted user" />
      <div>
        <p>{isOwn ? 'The page was deleted. You can restore it:' : 'The page was deleted.'}</p>
        {isOwn && <RestoreButton />}
      </div>
    </div>
  );
}
