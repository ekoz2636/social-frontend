import type { SettingsData } from '@/api/types';

export type VisibilityMode = SettingsData['visibilityMode'];

export const VISIBILITY_OPTIONS: { value: VisibilityMode; label: string }[] = [
  { value: 0, label: 'Invisible' },
  { value: 1, label: 'Private' },
  { value: 2, label: 'Visible' },
];

export function toVisibilityMode(value: unknown): VisibilityMode {
  const option = VISIBILITY_OPTIONS.find((item) => String(item.value) === String(value));
  if (!option) {
    throw new Error(`Unknown visibility mode: ${String(value)}`);
  }

  return option.value;
}
