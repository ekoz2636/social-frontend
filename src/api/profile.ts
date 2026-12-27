import { api, unwrap } from '@/api/client';
import type { PasswordData, ProfileData, SettingsData, User } from '@/api/types';
import { toFormData } from '@/lib/formData';

export function fetchProfile(id: number, signal?: AbortSignal): Promise<User> {
  return unwrap(api.GET('/profiles/{id}', { params: { path: { id } }, signal }));
}

export function saveProfile(fields: ProfileData, avatar?: File): Promise<User> {
  return unwrap(
    api.POST('/profile/edit/save', {
      body: fields,
      bodySerializer: () => toFormData({ ...fields, avatar }),
    }),
  );
}

export function saveSettings(body: SettingsData): Promise<User> {
  return unwrap(api.POST('/profile/settings/save', { body }));
}

export function changePassword(body: PasswordData): Promise<User> {
  return unwrap(api.POST('/profile/settings/change-password', { body }));
}

export function deleteProfile(): Promise<User> {
  return unwrap(api.POST('/profile/delete'));
}

export function restoreProfile(): Promise<User> {
  return unwrap(api.POST('/profile/restore'));
}
