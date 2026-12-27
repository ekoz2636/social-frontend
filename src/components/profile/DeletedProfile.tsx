import { useMutation, useQueryClient } from '@tanstack/react-query';
import { keys } from '@/api/keys';
import { restoreProfile } from '@/api/profile';
import type { User } from '@/api/types';
import { PageTitle } from '@/components/PageTitle';
import { showInfo } from '@/components/toasts';
import '@/components/LinkButton.css';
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
    <div className="button">
      <button
        type="button"
        className="button__wrapper"
        disabled={isPending}
        onClick={() => mutate()}
      >
        <span className="button__label">Restore account</span>
      </button>
    </div>
  );
}

export function DeletedProfile({ user, isOwn }: { user: User; isOwn: boolean }) {
  return (
    <div className="profile_deleted">
      <PageTitle title="(Deleted account)" />
      <div className="profile-main__avatar">
        <img src={user.avatar} alt="Deleted user" />
      </div>
      <div className="profile-main__common-info">
        <p>{isOwn ? 'The page was deleted. You can restore it:' : 'The page was deleted.'}</p>
        {isOwn && <RestoreButton />}
      </div>
    </div>
  );
}
