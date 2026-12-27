import type { PasswordData } from '@/api/types';

/** Returns the reason why the password cannot be changed, null if everything is correct. */
export function findPasswordError(data: PasswordData): string | null {
  if (data.new_password !== data.new_password_confirmation) {
    return 'Password confirmation is incorrect';
  }
  if (data.password === '') {
    return 'Current password is required';
  }
  if (data.password === data.new_password) {
    return 'New password must not be the same as current password';
  }

  return null;
}
