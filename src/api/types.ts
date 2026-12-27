import type { components } from '@/api/schema';

type Schemas = components['schemas'];

export type User = Schemas['User'];
export type Partner = Schemas['Partner'];
export type Dialog = Schemas['Dialog'];
export type DialogDetails = Schemas['DialogDetails'];
export type Message = Schemas['Message'];

export type LoginData = Schemas['LoginRequest'];
export type RegisterData = Schemas['RegisterRequest'];
export type ProfileData = Omit<Schemas['EditSaveRequest'], 'avatar'>;
export type SettingsData = Schemas['SettingsSaveRequest'];
export type PasswordData = Schemas['ChangePasswordRequest'];
