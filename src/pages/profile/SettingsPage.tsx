import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { keys } from '@/api/keys';
import { changePassword, deleteProfile, saveSettings } from '@/api/profile';
import type { PasswordData, SettingsData, User } from '@/api/types';
import { confirm } from '@/components/confirm';
import { FormInput } from '@/components/FormInput';
import { PageTitle } from '@/components/PageTitle';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Field } from '@/components/profile/Field';
import { showErrors, showInfo } from '@/components/toasts';
import { SectionLayout } from '@/layouts/SectionLayout';
import { findPasswordError } from '@/lib/passwordChange';
import { toVisibilityMode, VISIBILITY_OPTIONS } from '@/lib/visibility';
import { useCurrentUser } from '@/session/useMe';

interface Changes {
  settings: SettingsData;
  /** null if the password is not changed */
  password: PasswordData | null;
}

function readForm(form: FormData): Changes {
  const value = (name: string) => String(form.get(name));
  const password = {
    password: value('password'),
    new_password: value('new_password'),
    new_password_confirmation: value('new_password_confirmation'),
  };

  return {
    settings: {
      email: value('email') || null,
      visibilityMode: toVisibilityMode(form.get('visibility-mode')),
    },
    password: password.new_password === '' ? null : password,
  };
}

function PasswordFields() {
  return (
    <div className="section-fields__passwords">
      <FormInput
        name="password"
        type="password"
        placeholder="Current password"
        autoComplete="current-password"
      />
      <FormInput
        name="new_password"
        type="password"
        placeholder="New password"
        autoComplete="new-password"
      />
      <FormInput
        name="new_password_confirmation"
        type="password"
        placeholder="Confirm new password"
        autoComplete="new-password"
      />
    </div>
  );
}

function SettingsForm({ user, onSaved }: { user: User; onSaved: () => void }) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: async ({ settings, password }: Changes) => {
      queryClient.setQueryData(keys.me, await saveSettings(settings));
      if (password !== null) {
        await changePassword(password);
      }
    },
    onSuccess: onSaved,
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const changes = readForm(new FormData(event.currentTarget));
    const error = changes.password && findPasswordError(changes.password);
    if (error) {
      showErrors([error]);
      return;
    }
    mutate(changes);
  }

  return (
    <form onSubmit={submit}>
      <div className="section-fields">
        <Field label="Change email" htmlFor="email">
          <FormInput
            id="email"
            name="email"
            type="email"
            placeholder={user.email ?? 'Email'}
            autoComplete="off"
          />
        </Field>
        <Field label="Visibility mode" htmlFor="visibility-mode">
          <select
            className="form-select visibility"
            id="visibility-mode"
            name="visibility-mode"
            defaultValue={user.visibilityMode}
          >
            {VISIBILITY_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Change password">
          <PasswordFields />
        </Field>
      </div>
      <div className="profile-edit__section-buttons">
        <PrimaryButton disabled={isPending}>Save</PrimaryButton>
      </div>
    </form>
  );
}

function DeleteProfileButton() {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: deleteProfile,
    // RequireAuth opens the page of the deleted profile
    onSuccess: (user) => queryClient.setQueryData(keys.me, user),
  });

  async function handleClick() {
    if (await confirm('Your profile will be deleted. You can restore it later.')) {
      mutate();
    }
  }

  return (
    <div className="profile-edit__additional">
      <button type="button" disabled={isPending} onClick={() => void handleClick()}>
        Delete profile
      </button>
    </div>
  );
}

export function SettingsPage() {
  const user = useCurrentUser();
  const [savesCount, setSavesCount] = useState(0);

  function handleSaved() {
    // a new form has empty email and passwords
    setSavesCount((count) => count + 1);
    showInfo('Settings have been saved');
  }

  return (
    <SectionLayout>
      <PageTitle title="Settings" />
      <SettingsForm key={savesCount} user={user} onSaved={handleSaved} />
      <DeleteProfileButton />
    </SectionLayout>
  );
}
