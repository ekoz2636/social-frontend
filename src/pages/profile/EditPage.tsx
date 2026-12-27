import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { keys } from '@/api/keys';
import { saveProfile } from '@/api/profile';
import type { ProfileData, User } from '@/api/types';
import { BirthdateSelect } from '@/components/BirthdateSelect';
import { FormInput } from '@/components/FormInput';
import { PageTitle } from '@/components/PageTitle';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Field } from '@/components/profile/Field';
import { showInfo } from '@/components/toasts';
import { SectionLayout } from '@/layouts/SectionLayout';
import type { Birthdate } from '@/lib/birthdate';
import { useCurrentUser } from '@/session/useMe';

function toBirthdate({ dayOfBirth, monthOfBirth, yearOfBirth }: User): Birthdate {
  return { dayOfBirth, monthOfBirth, yearOfBirth };
}

function EditForm({ user, onSaved }: { user: User; onSaved: (user: User) => void }) {
  const [birthdate, setBirthdate] = useState(() => toBirthdate(user));
  const [avatar, setAvatar] = useState<File>();
  const { mutate, isPending } = useMutation({
    mutationFn: (fields: ProfileData) => saveProfile(fields, avatar),
    onSuccess: onSaved,
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    mutate({
      firstName: String(form.get('firstName')),
      lastName: String(form.get('lastName')),
      about: String(form.get('about')),
      ...birthdate,
    });
  }

  return (
    <form onSubmit={submit}>
      <div className="section-fields">
        <Field label="Avatar" htmlFor="avatar">
          <img className="section-fields__avatar" src={user.avatar} alt="current account avatar" />
          <input
            id="avatar"
            type="file"
            accept="image/*"
            onChange={({ target }) => setAvatar(target.files?.[0])}
          />
        </Field>
        <Field label="First name" htmlFor="firstName">
          <FormInput
            id="firstName"
            name="firstName"
            placeholder="First name"
            defaultValue={user.firstName}
          />
        </Field>
        <Field label="Lastname" htmlFor="lastName">
          <FormInput
            id="lastName"
            name="lastName"
            placeholder="Lastname"
            defaultValue={user.lastName}
          />
        </Field>
        <Field label="Date of birth">
          <BirthdateSelect value={birthdate} onChange={setBirthdate} />
        </Field>
        <Field label="About" htmlFor="about">
          <textarea
            id="about"
            name="about"
            title="Tell something about you"
            cols={30}
            rows={10}
            defaultValue={user.about ?? ''}
          />
        </Field>
      </div>
      <div className="profile-edit__section-buttons">
        <PrimaryButton disabled={isPending}>Save</PrimaryButton>
      </div>
    </form>
  );
}

export function EditPage() {
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const [savesCount, setSavesCount] = useState(0);

  function handleSaved(saved: User) {
    queryClient.setQueryData(keys.me, saved);
    // a new form shows the values as the server has saved them and forgets the uploaded file
    setSavesCount((count) => count + 1);
    showInfo('Profile has been saved');
  }

  return (
    <SectionLayout>
      <PageTitle title="Edit account" />
      <EditForm key={savesCount} user={user} onSaved={handleSaved} />
    </SectionLayout>
  );
}
