import type { User } from '@/api/types';
import { LinkButton } from '@/components/LinkButton';
import { PageTitle } from '@/components/PageTitle';
import { formatBirthdate } from '@/lib/birthdate';
import '@/components/profile/ProfileCard.css';

function InfoBlock({ label, value }: { label: string; value: string | null }) {
  if (!value) {
    return null;
  }

  return (
    <>
      <hr />
      <div className="profile-info-block">
        <span className="profile-info-block__info-label">{label}</span>
        <span className="profile-info-block__info-value">{value}</span>
      </div>
    </>
  );
}

/** Fields that the user has hidden come empty and are not shown. */
export function ProfileCard({ user, isOwn }: { user: User; isOwn: boolean }) {
  const fullName = `${user.firstName} ${user.lastName}`;

  return (
    <div className="profile-main">
      <PageTitle title={fullName} />
      <div className="profile-main__left">
        <div className="profile-main__avatar">
          <img src={user.avatar} alt={fullName} />
          {isOwn && <LinkButton to="/profile/edit" text="Edit profile" />}
        </div>
      </div>
      <div className="profile-main__right">
        <div className="profile-main__common-info">
          <h2 className="profile-main__fullname">{fullName}</h2>
          <InfoBlock label="Date of birth" value={formatBirthdate(user)} />
          <InfoBlock label="About" value={user.about} />
        </div>
      </div>
    </div>
  );
}
