import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useState } from 'react';
import { register, startSession } from '@/api/session';
import { BirthdateSelect } from '@/components/BirthdateSelect';
import { FormInput } from '@/components/FormInput';
import { PrimaryButton } from '@/components/PrimaryButton';
import { EMPTY_BIRTHDATE } from '@/lib/birthdate';

export function RegisterForm() {
  const queryClient = useQueryClient();
  const [birthdate, setBirthdate] = useState(EMPTY_BIRTHDATE);
  const { mutate, isPending } = useMutation({
    mutationFn: register,
    onSuccess: (user) => startSession(queryClient, user),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name));
    mutate({
      firstName: value('firstName'),
      lastName: value('lastName'),
      ...birthdate,
      email: value('email'),
      password: value('password'),
      password_confirmation: value('password_confirmation'),
    });
  }

  return (
    <form className="auth__form" onSubmit={submit}>
      <div className="auth__form-field">
        <FormInput
          name="firstName"
          title="first name"
          placeholder="Your first name"
          autoComplete="given-name"
          required
        />
      </div>
      <div className="auth__form-field">
        <FormInput
          name="lastName"
          title="last name"
          placeholder="Your last name"
          autoComplete="family-name"
          required
        />
      </div>
      <fieldset className="auth__form-group">
        <legend>Date of birth</legend>
        <BirthdateSelect value={birthdate} onChange={setBirthdate} />
      </fieldset>
      <div className="auth__form-field">
        <FormInput
          name="email"
          type="email"
          title="email"
          placeholder="Email"
          autoComplete="username"
          required
        />
      </div>
      <div className="auth__form-field">
        <FormInput
          name="password"
          type="password"
          title="password"
          placeholder="Password"
          autoComplete="new-password"
          required
        />
      </div>
      <div className="auth__form-field">
        <FormInput
          name="password_confirmation"
          type="password"
          title="password confirmation"
          placeholder="Confirm your password"
          autoComplete="new-password"
          required
        />
      </div>
      <div className="auth__form-field">
        <PrimaryButton wide disabled={isPending}>
          Sign up
        </PrimaryButton>
      </div>
    </form>
  );
}
