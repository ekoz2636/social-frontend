import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { FormEvent } from 'react';
import { login, startSession } from '@/api/session';
import { FormInput } from '@/components/FormInput';
import { PrimaryButton } from '@/components/PrimaryButton';

export function LoginForm() {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: login,
    onSuccess: (user) => startSession(queryClient, user),
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    mutate({ email: String(form.get('email')), password: String(form.get('password')) });
  }

  return (
    <form className="auth__form" onSubmit={submit}>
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
          autoComplete="current-password"
          required
        />
      </div>
      <div className="auth__form-field auth__form-field_left">
        <PrimaryButton disabled={isPending}>Sign in</PrimaryButton>
      </div>
    </form>
  );
}
